import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';

export interface ApiBalance {
  account_id: number;
  owner_name: string;
  currency: string;
  balance: number;
}

export interface ApiAccount {
  id: number;
  owner_name: string;
  currency: string;
  created_at?: string;
}

export interface ApiTransaction {
  id: number;
  account_id: number;
  type: 'deposit' | 'withdrawal';
  amount: number | string;
  description: string | null;
  balance_after: number | string;
  created_at: string;
}

export interface ApiTransactionsResponse {
  account_id: number;
  currency: string;
  transactions: ApiTransaction[];
}

export interface ApiFiatConversion {
  account_id?: number;
  provider: string;
  conversion_type: 'fiat';
  from_currency: string;
  to_currency: string;
  original_balance: number;
  converted_balance: number;
  rate: number;
  date?: string;
}

export interface ApiCryptoConversion {
  account_id?: number;
  provider: string;
  conversion_type: 'crypto';
  from_currency: string;
  to_crypto: string;
  market_symbol: string;
  original_balance: number;
  price: number;
  converted_amount: number;
}

export interface ApiErrorBody {
  error?: string;
}

@Injectable({ providedIn: 'root' })
export class BankingApiClient {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl.replace(/\/$/, '');

  getBalance(accountId: number): Observable<ApiBalance> {
    return this.http.get<ApiBalance>(`${this.base}/accounts/${accountId}/balance`);
  }

  getAccount(accountId: number): Observable<ApiAccount> {
    return this.http.get<ApiAccount>(`${this.base}/accounts/${accountId}`);
  }

  getTransactions(accountId: number): Observable<ApiTransactionsResponse> {
    return this.http.get<ApiTransactionsResponse>(
      `${this.base}/accounts/${accountId}/transactions`,
    );
  }

  deposit(
    accountId: number,
    amount: number,
    description?: string,
  ): Observable<Record<string, unknown>> {
    return this.http.post<Record<string, unknown>>(
      `${this.base}/accounts/${accountId}/deposits`,
      { amount, description: description ?? '' },
    );
  }

  withdraw(
    accountId: number,
    amount: number,
    description?: string,
  ): Observable<Record<string, unknown>> {
    return this.http.post<Record<string, unknown>>(
      `${this.base}/accounts/${accountId}/withdrawals`,
      { amount, description: description ?? '' },
    );
  }

  convertFiat(accountId: number, to: string): Observable<ApiFiatConversion> {
    return this.http.get<ApiFiatConversion>(
      `${this.base}/accounts/${accountId}/balance/convert/fiat`,
      { params: { to } },
    );
  }

  convertCrypto(accountId: number, to: string): Observable<ApiCryptoConversion> {
    return this.http.get<ApiCryptoConversion>(
      `${this.base}/accounts/${accountId}/balance/convert/crypto`,
      { params: { to } },
    );
  }
}
