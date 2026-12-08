import type { OnboardingStatus } from '../../auth/types/auth.types';

/** `/dashboard/summary` onboarding block (verified): progress + setupChecklist + kycStatus. */
export interface OnboardingView {
  percent: number;
  signupDone: boolean;
  kycStatus: string;
  kycDone: boolean;
  setupDone: boolean;
}

const asRecord = (v: unknown) => (v && typeof v === 'object' ? (v as Record<string, unknown>) : {});

export function toOnboardingView(onboarding: OnboardingStatus | null | undefined): OnboardingView {
  const progress = asRecord(onboarding?.progress);
  const checklist = asRecord(onboarding?.setupChecklist);
  const kycStatus = String(onboarding?.kycStatus ?? 'not_started');
  return {
    percent: Math.round(Number(progress.percent ?? 0)),
    signupDone: Boolean(progress.signupCompleted ?? onboarding?.passwordSet ?? true),
    kycStatus,
    kycDone: Boolean(progress.kycCompleted ?? kycStatus === 'approved'),
    setupDone: Boolean(progress.setupCompleted ?? checklist.completed),
  };
}

export const isOnboardingComplete = (view: OnboardingView) => view.kycDone && view.setupDone;
