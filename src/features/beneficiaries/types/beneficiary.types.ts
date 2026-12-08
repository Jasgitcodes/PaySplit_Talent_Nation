/** A beneficiary as listed by GET /beneficiaries. Body undocumented beyond these fields. */
export interface Beneficiary {
  id: string;
  accountName?: string;
  accountNumber?: string;
  bankName?: string;
  bankCode?: string;
  categoryId?: string;
  narration?: string | null;
  status?: 'active' | 'paused' | string;
  [key: string]: unknown;
}

/** POST /beneficiaries/resolve */
export interface ResolveAccountDto {
  bankCode: string;
  accountNumber: string;
}

/** Documented as `{ bankCode, bankName, accountNumber, accountName }`. */
export interface ResolvedAccount {
  bankCode: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
}

/** POST /beneficiaries — the account name is resolved server-side. */
export interface CreateBeneficiaryDto {
  bankCode: string;
  accountNumber: string;
  categoryId: string;
  narration?: string;
}

/** PATCH /beneficiaries/:id — bank and account number can't be changed. */
export interface UpdateBeneficiaryDto {
  categoryId?: string;
  narration?: string | null;
  /** Paused beneficiaries are skipped by splits. */
  status?: 'active' | 'paused';
}

export interface BeneficiaryTransactionParams {
  page?: number;
  limit?: number;
  search?: string;
}
