import type { Page } from '../../../lib/pagination';

export type VerificationFilter = 'all' | 'verified' | 'unverified';
export type TransactionTypeFilter = 'all' | 'wallet' | 'beneficiary' | 'salary';
export type DirectionFilter = 'all' | 'in' | 'out';
export type RuleStatusFilter = 'all' | 'active' | 'paused';
export type PaymentStatus = 'pending' | 'success' | 'failed' | 'reversed' | 'completed';

export interface AdminOverview {
  totalUsers: number;
  verifiedUsers: number;
  unverifiedUsers: number;
  verificationRate: number;
  totalSalaryPaidKobo: number;
  paidEmployeesCount: number;
}

export interface AdminProfile {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  role: string;
  profileImageUrl?: string;
  createdAt?: string;
  passwordUpdatedAt?: string;
}

export interface UpdateAdminProfilePayload {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
}

export interface AdminUserListParams {
  page?: number;
  limit?: number;
  search?: string;
  verification?: VerificationFilter;
}

export interface AdminUserRow {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  profileImageUrl?: string;
  country: string;
  joinedAt?: string;
  isVerified: boolean;
  verificationLabel: string;
  verificationMethod?: string;
  accountStatus: string;
  salaryAccountBank?: string;
  salaryAccountNumber?: string;
  totalPaidKobo: number;
  payDay?: number;
  salaryAmountKobo?: number;
  payInEligible: boolean;
  payInReason?: string;
  paidThisCycle: boolean;
}

export interface AdminUserDetail {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  profileImageUrl?: string;
  country: string;
  joinedAt?: string;
  isVerified: boolean;
  verificationLabel: string;
  activeWalletsCount: number;
  cumulativeWalletBalanceKobo: number;
  savedBeneficiariesCount: number;
  beneficiaryCategoriesCount: number;
  activeSplitRulesCount: number;
  expectedSalaryDay?: number;
}

export interface AdminSalaryPaymentsParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  userId?: string;
  from?: string;
  to?: string;
}

export interface AdminSalaryPaymentRow {
  reference: string;
  userId?: string;
  employeeName: string;
  employeeEmail: string;
  status: string;
  amountKobo: number;
  createdAt?: string;
  senderName?: string;
  narration?: string;
  providerReference?: string;
}

export interface AdminSalaryPaymentDetail extends AdminSalaryPaymentRow {
  accountNumber?: string;
  bankName?: string;
  completedAt?: string;
  receipt?: Record<string, unknown>;
}

export interface AdminUserTransactionsParams {
  page?: number;
  limit?: number;
  type?: TransactionTypeFilter;
  direction?: DirectionFilter;
  status?: string;
  search?: string;
  from?: string;
  to?: string;
}

export interface AdminUserTransactionRow {
  reference: string;
  destination: string;
  category: string;
  date?: string;
  status: string;
  amountKobo: number;
  direction: 'in' | 'out';
  type?: string;
  narration?: string;
  providerReference?: string;
}

export interface AdminUserSplitRulesParams {
  page?: number;
  limit?: number;
  status?: RuleStatusFilter;
  search?: string;
}

export interface AdminUserSplitRuleRow {
  id: string;
  name: string;
  destination: string;
  destinationType?: string;
  methodType: 'percentage' | 'fixed';
  methodDisplay: string;
  createdAt?: string;
  allocatedThisMonthKobo: number;
  status: 'active' | 'paused';
}

export interface AdminUserWalletCard {
  id: string;
  name: string;
  category: string;
  balanceKobo: number;
  targetKobo: number;
  progressPercent: number;
  createdAt?: string;
  accentHex?: string;
  colorIndex: number;
}

export interface AdminUserWalletActivityParams {
  page?: number;
  limit?: number;
  direction?: DirectionFilter;
  search?: string;
}

export interface AdminUserWalletActivityRow {
  reference: string;
  destination: string;
  category: string;
  date?: string;
  status: string;
  amountKobo: number;
  direction: 'in' | 'out';
}

export interface AdminUserBeneficiariesParams {
  page?: number;
  limit?: number;
  status?: RuleStatusFilter;
  search?: string;
}

export interface AdminUserBeneficiaryRow {
  id: string;
  name: string;
  bankName: string;
  accountNumber: string;
  category: string;
  nextSplit?: string;
  status: 'active' | 'paused';
}

export interface AdminKycChecklistItem {
  id: string;
  title: string;
  status: string;
  submittedAt?: string;
  verifiedBy?: string;
}

export interface AdminUserVerification {
  accountNumber: string;
  accountName: string;
  bankName: string;
  salaryAmountKobo: number;
  phoneNumber: string;
  maskedIdentity: string;
  identityType?: string;
  checklist: AdminKycChecklistItem[];
}

export type AdminPage<T> = Page<T>;
