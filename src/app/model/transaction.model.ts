export type TransactionType = 'deposit' | 'withdraw';

export interface BankTransaction {
  id: string;
  type: TransactionType;
  amount: number;
  currency: string;
  createdAt: string;
  note?: string;
}
