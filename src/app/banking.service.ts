import { Injectable, computed, signal } from '@angular/core';
import { BankTransaction, TransactionType } from './model/transaction.model';

const STORAGE_KEY = 'bank123-bank-v1';
const LEGACY_STORAGE_KEY = 'tipsit-bank-v1';

interface PersistedState {
  accountHolder: string;
  accountIban: string;
  balance: number;
  transactions: BankTransaction[];
}

function newId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

const SUPPORTED_FIAT = ['USD', 'GBP', 'CHF', 'JPY'] as const;
export type FiatCode = (typeof SUPPORTED_FIAT)[number];

const SUPPORTED_CRYPTO = ['BTC', 'ETH', 'SOL'] as const;
export type CryptoCode = (typeof SUPPORTED_CRYPTO)[number];

@Injectable({
  providedIn: 'root',
})
export class BankingService {
  /** Unità di valuta FIAT ricevute per 1 EUR (tassi dimostrativi). */
  private readonly fiatUnitsPerEur: Record<FiatCode, number> = {
    USD: 1.085,
    GBP: 0.87,
    CHF: 0.95,
    JPY: 162,
  };

  /** Unità crypto ricevute per 1 EUR (tassi dimostrativi). */
  private readonly cryptoUnitsPerEur: Record<CryptoCode, number> = {
    BTC: 0.000011,
    ETH: 0.00032,
    SOL: 0.0068,
  };

  readonly accountHolder = signal<string>('');
  readonly accountIban = signal<string>('');
  readonly balance = signal<number>(0);
  readonly transactions = signal<BankTransaction[]>([]);

  readonly sortedTransactions = computed(() =>
    [...this.transactions()].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    ),
  );

  readonly isOnboarded = computed(
    () => this.accountHolder().trim().length > 0 && this.normalizeIban(this.accountIban()).length >= 15,
  );

  readonly fiatOptions = SUPPORTED_FIAT;
  readonly cryptoOptions = SUPPORTED_CRYPTO;

  constructor() {
    this.migrateLegacyStorage();
    this.load();
  }

  setAccount(holder: string, iban: string): void {
    const h = holder.trim();
    const ib = this.normalizeIban(iban);
    this.accountHolder.set(h);
    this.accountIban.set(this.formatIbanDisplay(ib));
    if (this.balance() === 0 && this.transactions().length === 0) {
      this.balance.set(2500);
    }
    this.persist();
  }

  updateHolder(name: string): void {
    this.accountHolder.set(name.trim());
    this.persist();
  }

  deposit(amount: number, note?: string): { ok: true } | { ok: false; error: string } {
    const n = this.parseAmount(amount);
    if (n === null) return { ok: false, error: 'Importo non valido' };
    if (n <= 0) return { ok: false, error: "L'importo deve essere maggiore di zero" };
    this.pushTx('deposit', n, undefined, note);
    this.balance.update((b) => b + n);
    this.persist();
    return { ok: true };
  }

  withdraw(amount: number, note?: string): { ok: true } | { ok: false; error: string } {
    const n = this.parseAmount(amount);
    if (n === null) return { ok: false, error: 'Importo non valido' };
    if (n <= 0) return { ok: false, error: "L'importo deve essere maggiore di zero" };
    if (n > this.balance()) return { ok: false, error: 'Saldo insufficiente' };
    this.pushTx('withdraw', n, undefined, note);
    this.balance.update((b) => b - n);
    this.persist();
    return { ok: true };
  }

  exchangeFiat(
    amountEur: number,
    target: FiatCode,
  ): { ok: true } | { ok: false; error: string } {
    const n = this.parseAmount(amountEur);
    if (n === null) return { ok: false, error: 'Importo non valido' };
    if (n <= 0) return { ok: false, error: "L'importo deve essere maggiore di zero" };
    if (n > this.balance()) return { ok: false, error: 'Saldo insufficiente' };
    const rate = this.fiatUnitsPerEur[target];
    const foreign =
      target === 'JPY' ? Math.round(n * rate) : Math.round(n * rate * 100) / 100;
    const counter = `≈ ${this.formatFiat(foreign, target)}`;
    this.pushTx('exchange_fiat', n, counter, `Cambio FIAT EUR → ${target}`);
    this.balance.update((b) => b - n);
    this.persist();
    return { ok: true };
  }

  exchangeCrypto(
    amountEur: number,
    target: CryptoCode,
  ): { ok: true } | { ok: false; error: string } {
    const n = this.parseAmount(amountEur);
    if (n === null) return { ok: false, error: 'Importo non valido' };
    if (n <= 0) return { ok: false, error: "L'importo deve essere maggiore di zero" };
    if (n > this.balance()) return { ok: false, error: 'Saldo insufficiente' };
    const rate = this.cryptoUnitsPerEur[target];
    const foreign = Math.round(n * rate * 1e8) / 1e8;
    const counter = `≈ ${this.formatCrypto(foreign, target)}`;
    this.pushTx('exchange_crypto', n, counter, `Cambio crypto EUR → ${target}`);
    this.balance.update((b) => b - n);
    this.persist();
    return { ok: true };
  }

  maskedIban(): string {
    const raw = this.normalizeIban(this.accountIban());
    if (raw.length < 8) return this.accountIban();
    return `${raw.slice(0, 4)} ···· ···· ${raw.slice(-4)}`;
  }

  formatMoney(value: number): string {
    return new Intl.NumberFormat('it-IT', {
      style: 'currency',
      currency: 'EUR',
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

  private migrateLegacyStorage(): void {
    if (!localStorage.getItem(STORAGE_KEY) && localStorage.getItem(LEGACY_STORAGE_KEY)) {
      const raw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (raw) localStorage.setItem(STORAGE_KEY, raw);
    }
  }

  private pushTx(
    type: TransactionType,
    amount: number,
    counterparty?: string,
    note?: string,
  ): void {
    const tx: BankTransaction = {
      id: newId(),
      type,
      amount,
      currency: 'EUR',
      createdAt: new Date().toISOString(),
      counterparty,
      note,
    };
    this.transactions.update((list) => [tx, ...list]);
  }

  private parseAmount(v: number): number | null {
    if (typeof v !== 'number' || Number.isNaN(v)) return null;
    return Math.round(v * 100) / 100;
  }

  private normalizeIban(s: string): string {
    return s.replace(/\s/g, '').toUpperCase();
  }

  private formatIbanDisplay(raw: string): string {
    const c = this.normalizeIban(raw);
    if (!c) return '';
    return c.replace(/(.{4})/g, '$1 ').trim();
  }

  private sanitizeTransactions(raw: unknown[]): BankTransaction[] {
    const allowed: TransactionType[] = ['deposit', 'withdraw', 'exchange_fiat', 'exchange_crypto'];
    const out: BankTransaction[] = [];
    for (const item of raw) {
      if (!item || typeof item !== 'object') continue;
      const t = item as Record<string, unknown>;
      if (typeof t['id'] !== 'string' || typeof t['amount'] !== 'number' || typeof t['createdAt'] !== 'string')
        continue;
      let type = t['type'] as string;
      if (type === 'transfer') type = 'withdraw';
      if (!allowed.includes(type as TransactionType)) continue;
      out.push({
        ...(t as unknown as BankTransaction),
        type: type as TransactionType,
      });
    }
    return out;
  }

  private load(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw) as PersistedState;
      if (typeof data.balance === 'number') this.balance.set(data.balance);
      if (Array.isArray(data.transactions)) this.transactions.set(this.sanitizeTransactions(data.transactions));
      if (typeof data.accountHolder === 'string') this.accountHolder.set(data.accountHolder);
      if (typeof data.accountIban === 'string') this.accountIban.set(data.accountIban);
    } catch {
      /* ignore corrupt storage */
    }
  }

  private persist(): void {
    const payload: PersistedState = {
      accountHolder: this.accountHolder(),
      accountIban: this.accountIban(),
      balance: this.balance(),
      transactions: this.transactions(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }
}
