import type { OnboardingStatus } from '../../auth/types/auth.types';

export type SplitDestinationType = 'wallet' | 'beneficiary';
export type SplitMethod = 'fixed' | 'percentage';

export const SPLIT_RULE_PRIORITY = { min: 1, max: 100, default: 10 } as const;

/** POST /split-rules */
export interface CreateSplitRuleDto {
  name: string;
  /** 1-100; lower runs first. */
  priority: number;
  destinationType: SplitDestinationType;
  walletId?: string;
  beneficiaryId?: string;
  method: SplitMethod;
  /** fixed: kobo (₦30,000 = 3000000). percentage: percent of salary, up to 2 decimals. */
  value: number;
  status?: 'active' | 'paused';
}

export interface SplitRule extends CreateSplitRuleDto {
  id: string;
  [key: string]: unknown;
}

/** Documented as `{ rule, onboarding }`. */
export interface CreateSplitRuleResponse {
  rule: SplitRule;
  onboarding?: OnboardingStatus;
}

export type SplitRuleStatusFilter = 'all' | 'active' | 'paused';

/** GET /split-rules */
export interface SplitRuleListParams {
  page?: number;
  /** 1-100 */
  limit?: number;
  status?: SplitRuleStatusFilter;
  /** Rule or destination name */
  search?: string;
}

/** GET /split-rules/summary (verified against the dev API). Amounts in kobo. */
export interface SplitRulesSummary {
  baselineSalary: number;
  totalAllocated: number;
  allocatedPercent: number | null;
  remainder: number;
  remainderPercent: number | null;
  overAllocated: boolean;
  activeRules: number;
  toWallets: number;
  toBeneficiaries: number;
  segments: Array<{
    ruleId: string;
    name: string;
    destinationName: string;
    destinationType: SplitDestinationType;
    /** Wallet accent hex, or null for beneficiaries. */
    color: string | null;
    amount: number;
    percent: number;
  }>;
}
