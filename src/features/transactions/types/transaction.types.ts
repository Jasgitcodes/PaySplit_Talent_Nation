import type { AnyRecord } from '../../../lib/pick';

/** Tabs: All / Wallet / Beneficiary (salary = incoming credits only). */
export type TransactionTypeFilter = 'all' | 'wallet' | 'beneficiary' | 'salary';
export type TransactionDirectionFilter = 'all' | 'in' | 'out';
export type TransactionStatusFilter = 'pending' | 'success' | 'failed' | 'reversed';

/** Query params shared by GET /transactions and GET /transactions/export. Dates: YYYY-MM-DD, Lagos time. */
export interface TransactionFilters {
  type?: TransactionTypeFilter;
  direction?: TransactionDirectionFilter;
  status?: TransactionStatusFilter;
  search?: string;
  from?: string;
  to?: string;
}

export interface TransactionListParams extends TransactionFilters {
  page?: number;
  /** 1-100 */
  limit?: number;
}

/** Which bucket a transaction belongs to; drives the icon and amount colour. */
export type TransactionKind = 'salary' | 'wallet' | 'beneficiary' | 'other';

/**
 * What the tables and the details drawer render. Amounts in kobo.
 * The list body is `{ data, pagination }` but its items are undocumented, so every field
 * goes through `toTransactionView`, keyed on the CSV export's columns
 * (Reference, Date, Type, Description, Destination, Category, Status, Direction, Amount, Fee, Narration).
 */
export interface TransactionView {
  id: string;
  reference: string;
  kind: TransactionKind;
  /** Raw `type` from the API, e.g. "salary_credit", "wallet_allocation". */
  type?: string;
  /** "Dec Trip Fund Wallet", "Transfer to Funke Adebayo", "Transfer from Talent Nation" */
  title: string;
  destinationName?: string;
  /** "Wallet", "Beneficiary", "Salary account" */
  destinationType?: string;
  category?: string;
  occurredAt?: string;
  status: string;
  /** Always positive. */
  amount: number;
  direction: 'in' | 'out';
  fee?: number;
  narration?: string;
  providerReference?: string;
  failureReason?: string;
  raw: AnyRecord;
}
