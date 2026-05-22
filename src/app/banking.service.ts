import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ApiTransaction, BankingApiClient } from './banking-api.client';
import { BankTransaction, TransactionType } from './model/transaction.model';

const STORAGE_KEY = 'bank123-account-v1';

interface PersistedAccount {
  accountId: number;
}

export type OpResult = { ok: true; message?: string } | { ok: false; error: string };

const SUPPORTED_FIAT = ['USD', 'GBP', 'CHF', 'JPY'] as const;
export type FiatCode = (typeof SUPPORTED_FIAT)[number];

const SUPPORTED_CRYPTO = ['BTC', 'ETH', 'SOL'] as const;
export type CryptoCode = (typeof SUPPORTED_CRYPTO)[number];

@Injectable({
  providedIn: 'root',
})
export class BankingService {
  private readonly api = inject(BankingApiClient);

  readonly accountId = signal<number | null>(null);
  readonly accountHolder = signal<string>('');
  readonly accountCurrency = signal<string>('EUR');
  readonly balance = signal<number>(0);
  readonly transactions = signal<BankTransaction[]>([]);
  readonly loading = signal(false);

  readonly sortedTransactions = computed(() =>
    [...this.transactions()].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    ),
  );

  readonly hasAccount = computed(() => {
    const id = this.accountId();
    return typeof id === 'number' && id > 0;
  });

  readonly fiatOptions = SUPPORTED_FIAT;
  readonly cryptoOptions = SUPPORTED_CRYPTO;

  constructor() {
    this.load();
    const id = this.accountId();
    if (id) {
      void this.refreshFromApi();
    }
  }

  async connectAccount(id: number): Promise<OpResult> {
    if (!Number.isInteger(id) || id <= 0) {
      return { ok: false, error: 'ID conto non valido.' };
    }
    this.loading.set(true);
    try {
      const balance = await firstValueFrom(this.api.getBalance(id));
      this.accountId.set(id);
      this.accountHolder.set(balance.owner_name);
      this.accountCurrency.set(balance.currency);
      this.balance.set(balance.balance);
      this.persist();
      await this.loadTransactions(id);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: this.errorMessage(err) };
    } finally {
      this.loading.set(false);
    }
  }

  disconnect(): void {
    this.accountId.set(null);
    this.accountHolder.set('');
    this.accountCurrency.set('EUR');
    this.balance.set(0);
    this.transactions.set([]);
    localStorage.removeItem(STORAGE_KEY);
  }

  async refreshFromApi(): Promise<OpResult> {
    const id = this.accountId();
    if (!id) return { ok: false, error: 'Nessun conto selezionato.' };
    this.loading.set(true);
    try {
      const balance = await firstValueFrom(this.api.getBalance(id));
      this.accountHolder.set(balance.owner_name);
      this.accountCurrency.set(balance.currency);
      this.balance.set(balance.balance);
      await this.loadTransactions(id);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: this.errorMessage(err) };
    } finally {
      this.loading.set(false);
    }
  }

  async deposit(amount: number, note?: string): Promise<OpResult> {
    const id = this.accountId();
    if (!id) return { ok: false, error: 'Nessun conto selezionato.' };
    const n = this.parseAmount(amount);
    if (n === null) return { ok: false, error: 'Importo non valido.' };
    if (n <= 0) return { ok: false, error: "L'importo deve essere maggiore di zero." };

    this.loading.set(true);
    try {
      await firstValueFrom(this.api.deposit(id, n, note));
      return await this.refreshFromApi();
    } catch (err) {
      return { ok: false, error: this.errorMessage(err) };
    } finally {
      this.loading.set(false);
    }
  }

  async withdraw(amount: number, note?: string): Promise<OpResult> {
    const id = this.accountId();
    if (!id) return { ok: false, error: 'Nessun conto selezionato.' };
    const n = this.parseAmount(amount);
    if (n === null) return { ok: false, error: 'Importo non valido.' };
    if (n <= 0) return { ok: false, error: "L'importo deve essere maggiore di zero." };

    this.loading.set(true);
    try {
      await firstValueFrom(this.api.withdraw(id, n, note));
      return await this.refreshFromApi();
    } catch (err) {
      return { ok: false, error: this.errorMessage(err) };
    } finally {
      this.loading.set(false);
    }
  }

  async convertFiatBalance(target: FiatCode): Promise<OpResult> {
    const id = this.accountId();
    if (!id) return { ok: false, error: 'Nessun conto selezionato.' };

    this.loading.set(true);
    try {
      const data = await firstValueFrom(this.api.convertFiat(id, target));
      const converted = this.formatFiat(data.converted_balance, data.to_currency);
      const original = this.formatMoney(data.original_balance, data.from_currency);
      return { ok: true, message: `${original} corrispondono a ${converted}.` };
    } catch (err) {
      return { ok: false, error: this.errorMessage(err) };
    } finally {
      this.loading.set(false);
    }
  }

  async convertCryptoBalance(target: CryptoCode): Promise<OpResult> {
    const id = this.accountId();
    if (!id) return { ok: false, error: 'Nessun conto selezionato.' };

    this.loading.set(true);
    try {
      const data = await firstValueFrom(this.api.convertCrypto(id, target));
      const original = this.formatMoney(data.original_balance, data.from_currency);
      const converted = this.formatCrypto(data.converted_amount, data.to_crypto);
      return { ok: true, message: `${original} corrispondono a ${converted}.` };
    } catch (err) {
      return { ok: false, error: this.errorMessage(err) };
    } finally {
      this.loading.set(false);
    }
  }

  maskedIban(): string {
    const id = this.accountId();
    if (!id) return '';
    return `Conto ${id}`;
  }

  formatMoney(value: number, currency?: string): string {
    const cur = currency ?? this.accountCurrency();
    return new Intl.NumberFormat('it-IT', {
      style: 'currency',
      currency: cur,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  }

  formatFiat(value: number, currency: string): string {
    return new Intl.NumberFormat('it-IT', {
      style: 'currency',
      currency,
      maximumFractionDigits: currency === 'JPY' ? 0 : 2,
    }).format(value);
  }

  formatCrypto(value: number, code: string): string {
    const decimals = code === 'BTC' ? 8 : 6;
    return `${value.toFixed(decimals)} ${code}`;
  }

  private async loadTransactions(accountId: number): Promise<void> {
    const res = await firstValueFrom(this.api.getTransactions(accountId));
    this.transactions.set(
      res.transactions.map((tx) => this.mapTransaction(tx, res.currency)),
    );
  }

  private mapTransaction(tx: ApiTransaction, currency: string): BankTransaction {
    const type: TransactionType = tx.type === 'withdrawal' ? 'withdraw' : 'deposit';
    return {
      id: String(tx.id),
      type,
      amount: Number(tx.amount),
      currency,
      createdAt: tx.created_at,
      note: tx.description ?? undefined,
    };
  }

  private parseAmount(v: number): number | null {
    if (typeof v !== 'number' || Number.isNaN(v)) return null;
    return Math.round(v * 100) / 100;
  }

  private errorMessage(err: unknown): string {
    if (err instanceof HttpErrorResponse) {
      const body = err.error as { error?: string } | null;
      if (body?.error) return body.error;
      if (err.status === 404) return 'Conto non trovato.';
      if (err.status === 0) return 'Servizio non disponibile.';
      return `Errore ${err.status}`;
    }
    if (err instanceof Error) return err.message;
    return 'Operazione non riuscita.';
  }

  private load(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw) as PersistedAccount;
      if (typeof data.accountId === 'number' && data.accountId > 0) {
        this.accountId.set(data.accountId);
      }
    } catch {
      /* dati locali non validi */
    }
  }

  private persist(): void {
    const id = this.accountId();
    if (!id) return;
    const payload: PersistedAccount = { accountId: id };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }
}
