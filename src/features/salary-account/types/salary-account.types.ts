/**
 * GET /salary-account (also embedded in /dashboard/summary and /users/me/profile).
 * status: not_issued (before KYC approval), pending, active, failed, closed.
 * Account numbers are null until the account is active.
 */
export type SalaryAccountStatus = 'not_issued' | 'pending' | 'active' | 'failed' | 'closed';

export interface SalaryAccountFundingAccount {
  bankName: string;
  accountNumber: string;
  accountName: string;
}

export interface SalaryAccount {
  status: SalaryAccountStatus | string;
  accountNumber: string | null;
  maskedAccountNumber: string | null;
  bankName: string | null;
  accountName: string | null;
  accounts: SalaryAccountFundingAccount[];
  actionRequired: string | null;
  /** Kobo */
  balance: number;
  currency: string;
}

/** POST /salary-account/simulate-credit. `amount` is in kobo (₦850,000 = 85000000). */
export interface SimulateCreditDto {
  userId?: string;
  amount: number;
  senderName?: string;
  narration?: string;
}
