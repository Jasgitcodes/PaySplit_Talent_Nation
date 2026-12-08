import type { OnboardingStatus } from '../../auth/types/auth.types';

/** Salary income source. All amounts are in kobo. */
export interface Income {
  employerName: string;
  monthlyAmount: number;
  paydayDay: number;
}

/** PUT /setup/income */
export interface UpsertIncomeDto {
  employerName: string;
  /** Kobo: ₦850,000 = 85000000 */
  monthlyAmount: number;
  /** 1-31; 31 falls on the last day of short months. */
  paydayDay: number;
}

/** PUT /setup/income response (documented as `{ income, onboarding }`). */
export interface UpsertIncomeResponse {
  income: Income;
  onboarding?: OnboardingStatus;
}

export type SetupStepId = 'income' | 'wallet' | 'beneficiary' | 'rule';

/**
 * GET /setup/progress. Documented only as: `setupChecklist` drives the 4-step modal and
 * `progress.percent` drives the "Complete your account setup" card.
 */
export interface SetupProgress {
  setupChecklist?: unknown;
  progress?: { percent?: number; [key: string]: unknown };
  onboarding?: OnboardingStatus;
  [key: string]: unknown;
}
