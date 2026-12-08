import type { OnboardingStatus } from '../../auth/types/auth.types';
import type { SalaryAccount } from '../../salary-account/types/salary-account.types';

/** Amounts are in kobo. Shapes verified against the dev API (GET /dashboard/summary). */
export interface DashboardIncome {
  employerName: string;
  monthlyAmount: number;
  currency: string;
  paydayDay: number;
  paydayLabel: string;
  /** YYYY-MM-DD */
  nextPayday: string | null;
  updatedAt?: string;
}

export interface DashboardSummary {
  firstName: string;
  tier: number;
  salaryAccount: SalaryAccount | null;
  income: DashboardIncome | null;
  splitAllocation: {
    amount: number;
    activeRules: number;
    percentOfSalary: number | null;
  };
  wallets: {
    total: number;
    activeCount: number;
    withTargetCount: number;
  };
  nextSplitRun: {
    /** YYYY-MM-DD, or null when there is no payday yet. */
    date: string | null;
    /** "available" | "unavailable" | ... */
    fundStatus: string;
  };
  partition: {
    baselineSalary: number;
    toWallets: number;
    toBeneficiaries: number;
    remaining: number;
    remainingPercent: number | null;
  };
  unreadNotifications: number;
  onboarding?: OnboardingStatus;
}

/** GET /dashboard/cash-flow: monthly buckets ("2026-04"), daily for ranges up to 62 days ("2026-12-01"). */
export interface CashFlowBucket {
  period: string;
  inflow: number;
  toWallets: number;
  toBeneficiaries: number;
  movedBack: number;
}

export interface CashFlow {
  from: string;
  to: string;
  granularity: 'month' | 'day';
  buckets: CashFlowBucket[];
  totals: Omit<CashFlowBucket, 'period'>;
  monthOverMonth: {
    current: number;
    previous: number;
    changePercent: number | null;
  };
}

export interface CashFlowParams {
  from?: string;
  to?: string;
}
