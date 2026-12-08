import { asRecord, pickNumber, pickRecord, pickString } from '../../../lib/pick';
import type { KycStepId } from '../components/KycStepperSidebar';

/**
 * GET /kyc/status (verified against the dev API), also returned by every KYC step:
 *   { kycStatus: 'approved', currentStep: 'completed',
 *     steps: { profile: { completed, countryCode, phoneNumber },
 *              identity: { status: 'passed', method, maskedIdNumber, failureReason, attemptsRemaining, retryAvailableAt },
 *              liveness: { status, failureReason, attemptsRemaining, retryAvailableAt } },
 *     onboarding }
 * Older flat fields (profileCompleted, identityCompleted, ...) are still read as a fallback.
 */
export type KycCheckStatus = 'not_started' | 'pending' | 'passed' | 'failed' | string;

export interface KycCheck {
  status: KycCheckStatus;
  done: boolean;
  failed: boolean;
  /** Submitted and waiting on the provider or a manual review. */
  inReview: boolean;
  failureReason?: string;
  attemptsRemaining?: number;
  /** ISO time before which a retry is refused. */
  retryAvailableAt?: string;
}

export interface KycProgress {
  /** Overall: not_started | in_progress | pending | approved | rejected ... */
  kycStatus: string;
  currentStep?: string;
  approved: boolean;
  inReview: boolean;
  rejected: boolean;
  profile: { done: boolean; countryCode?: string; phoneNumber?: string };
  identity: KycCheck & { method?: string; maskedIdNumber?: string; region?: string };
  liveness: KycCheck;
}

const PASSED = /^(passed|approved|verified|completed|success)$/i;
const FAILED = /^(failed|rejected|declined|error)$/i;
const REVIEW = /pending|review|processing|submitted|manual/i;

function toCheck(step: Record<string, unknown> | undefined, legacyDone: unknown): KycCheck {
  const status = pickString(step, 'status') ?? (legacyDone ? 'passed' : 'not_started');
  return {
    status,
    done: PASSED.test(status) || Boolean(pickValueBool(step, 'completed')),
    failed: FAILED.test(status),
    inReview: REVIEW.test(status),
    failureReason: pickString(step, 'failureReason', 'reason'),
    attemptsRemaining: pickNumber(step, 'attemptsRemaining'),
    retryAvailableAt: pickString(step, 'retryAvailableAt'),
  };
}

const pickValueBool = (source: unknown, key: string) => asRecord(source)[key] === true;

export function toKycProgress(payload: unknown): KycProgress {
  const root = asRecord(payload);
  const steps = pickRecord(root, 'steps');
  const profileStep = pickRecord(steps, 'profile');
  const identityStep = pickRecord(steps, 'identity');
  const livenessStep = pickRecord(steps, 'liveness');

  const kycStatus = (pickString(root, 'kycStatus', 'overallStatus', 'status', 'onboarding.kycStatus') ?? 'not_started').toLowerCase();
  const identity = toCheck(identityStep, root.identityCompleted);
  const liveness = toCheck(livenessStep, root.livenessCompleted);

  return {
    kycStatus,
    currentStep: pickString(root, 'currentStep'),
    approved: kycStatus === 'approved' || kycStatus === 'verified',
    inReview: REVIEW.test(kycStatus),
    rejected: FAILED.test(kycStatus),
    profile: {
      done: pickValueBool(profileStep, 'completed') || Boolean(root.profileCompleted),
      countryCode: pickString(profileStep, 'countryCode') ?? pickString(root, 'countryCode'),
      phoneNumber: pickString(profileStep, 'phoneNumber') ?? pickString(root, 'phoneNumber'),
    },
    identity: {
      ...identity,
      method: pickString(identityStep, 'method') ?? pickString(root, 'method'),
      maskedIdNumber: pickString(identityStep, 'maskedIdNumber'),
      region: pickString(identityStep, 'region'),
    },
    liveness,
  };
}

const STEP_ORDER: KycStepId[] = ['profile', 'identity', 'liveness'];

/** Where to resume: the backend's `currentStep` when it names a step, else the first step not done. */
export function resumeStep(progress: KycProgress | undefined): KycStepId {
  if (!progress) return 'profile';
  if (STEP_ORDER.includes(progress.currentStep as KycStepId)) return progress.currentStep as KycStepId;
  if (!progress.profile.done) return 'profile';
  if (!progress.identity.done) return 'identity';
  return 'liveness';
}

/** "Verification failed: name mismatch. 1 attempt left." — or null when the check didn't fail. */
export function checkFailureMessage(check: KycCheck, fallback: string): string | null {
  if (!check.failed) return null;
  const parts = [check.failureReason ? `${fallback}: ${check.failureReason}.` : `${fallback}.`];
  if (check.retryAvailableAt) {
    const at = new Date(check.retryAvailableAt);
    if (!Number.isNaN(at.getTime()) && at.getTime() > Date.now()) {
      parts.push(`You can try again after ${at.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}.`);
    }
  }
  if (check.attemptsRemaining !== undefined) {
    parts.push(
      check.attemptsRemaining > 0
        ? `${check.attemptsRemaining} attempt${check.attemptsRemaining === 1 ? '' : 's'} left.`
        : 'No attempts left. Please contact support.',
    );
  }
  return parts.join(' ');
}
