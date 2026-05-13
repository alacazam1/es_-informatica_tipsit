export type TransactionType = 'deposit' | 'withdraw' | 'exchange_fiat' | 'exchange_crypto';

export interface BankTransaction {
  id: string;
  type: TransactionType;
  amount: number;
  currency: string;
  createdAt: string;
  /** Dettaglio aggiuntivo (es. importo in valuta ricevuta) */
  counterparty?: string;
  note?: string;
}
