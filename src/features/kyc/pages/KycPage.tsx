import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppShell } from '../../../components/layout/AppShell';
import { Button } from '../../../components/ui/Button';
import { FormAlert } from '../../../components/ui/FormAlert';
import { KycStepperSidebar, type KycStepId } from '../components/KycStepperSidebar';
import { ProfileBasicsStep } from '../components/ProfileBasicsStep';
import { IdentityVerificationStep } from '../components/IdentityVerificationStep';
import { LivenessStep } from '../components/LivenessStep';
import { IdentityApprovedModal } from '../components/IdentityApprovedModal';
import {
  useKycCountriesQuery,
  useKycStatusQuery,
  useSubmitLivenessMutation,
  useUpdateKycProfileMutation,
  useUploadInternationalIdentityMutation,
  useVerifyNigeriaIdentityMutation,
} from '../api/kyc.queries';
import { checkFailureMessage, resumeStep, toKycProgress } from '../api/kyc.normalize';
import type { DashboardLocationState } from '../../dashboard/pages/DashboardPage';

const DOCUMENT_LABELS: Record<string, string> = { bvn: 'BVN', nin: 'NIN', passport: 'Passport', drivers_license: "Driver's License" };

const IDENTITY_FAILED = 'Identity verification failed';
const LIVENESS_FAILED = 'Liveness check failed';

/** Shown instead of the step forms once KYC is approved or waiting on review. */
function KycResultPanel({
  tone,
  title,
  description,
  details,
}: {
  tone: 'success' | 'review';
  title: string;
  description: string;
  details?: Array<[string, string | undefined]>;
}) {
  return (
    <div className="flex flex-col items-center py-10 text-center">
      <span
        className={
          tone === 'success'
            ? 'flex h-14 w-14 items-center justify-center rounded-full bg-success-soft text-success'
            : 'flex h-14 w-14 items-center justify-center rounded-full bg-warning-soft text-warning'
        }
      >
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {tone === 'success' ? <path d="m5 12 5 5 9-10" /> : <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>}
        </svg>
      </span>
      <h2 className="mt-4 text-xl font-semibold text-ink">{title}</h2>
      <p className="mt-1.5 max-w-sm text-sm text-ink-secondary">{description}</p>
      {details && details.some(([, v]) => v) && (
        <dl className="mt-6 w-full max-w-sm divide-y divide-border-subtle rounded-xl border border-border-subtle text-sm">
          {details
            .filter((row): row is [string, string] => Boolean(row[1]))
            .map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 px-4 py-3">
                <dt className="text-ink-muted">{label}</dt>
                <dd className="font-medium text-ink">{value}</dd>
              </div>
            ))}
        </dl>
      )}
      <Link to="/app" className="mt-6">
        <Button className="h-11 px-6 text-sm">Go to Dashboard</Button>
      </Link>
    </div>
  );
}

export function KycPage() {
  const navigate = useNavigate();

  const [stepOverride, setStepOverride] = useState<KycStepId | null>(null);
  const [methodLabel, setMethodLabel] = useState('BVN');
  const [approvedModal, setApprovedModal] = useState<{ open: boolean; pendingReview: boolean }>({
    open: false,
    pendingReview: false,
  });

  const countriesQuery = useKycCountriesQuery();
  const statusQuery = useKycStatusQuery();
  const updateProfile = useUpdateKycProfileMutation();
  const verifyNigeria = useVerifyNigeriaIdentityMutation();
  const uploadInternational = useUploadInternationalIdentityMutation();
  const submitLiveness = useSubmitLivenessMutation();

  // Every KYC step returns the full status body and refreshes the status query, so this is always current.
  const progress = statusQuery.data ? toKycProgress(statusQuery.data) : undefined;
  const countries = countriesQuery.data ?? [];
  const activeStep = stepOverride ?? resumeStep(progress);
  const countryCode = updateProfile.variables?.countryCode ?? progress?.profile.countryCode ?? 'NG';

  const completedSteps: Record<KycStepId, boolean> = {
    profile: Boolean(progress?.profile.done),
    identity: Boolean(progress?.identity.done),
    liveness: Boolean(progress?.liveness.done),
  };

  // Approved, or both checks submitted and waiting on review: show the outcome, not a form.
  // Picking a step in the sidebar (stepOverride) still opens it.
  const result: 'approved' | 'review' | null =
    stepOverride || !progress
      ? null
      : progress.approved
        ? 'approved'
        : progress.inReview && !progress.identity.failed && !progress.liveness.failed &&
            (progress.liveness.done || progress.liveness.inReview)
          ? 'review'
          : null;

  // A failed check comes back as a normal status body, not an HTTP error: surface its reason.
  const identityFailure = progress ? checkFailureMessage(progress.identity, IDENTITY_FAILED) : null;
  const livenessFailure = progress ? checkFailureMessage(progress.liveness, LIVENESS_FAILED) : null;
  const methodName = progress?.identity.method ? (DOCUMENT_LABELS[progress.identity.method] ?? progress.identity.method.toUpperCase()) : undefined;

  const goToStep = (step: KycStepId) => setStepOverride(step);

  const handlePrevious = () => {
    if (activeStep === 'liveness') goToStep('identity');
    else if (activeStep === 'identity') goToStep('profile');
    else navigate('/app');
  };

  const handleSkip = () => {
    if (activeStep === 'profile') goToStep('identity');
    else if (activeStep === 'identity') goToStep('liveness');
    else navigate('/app');
  };

  const identityError =
    verifyNigeria.error ?? uploadInternational.error ?? (identityFailure ? new Error(identityFailure) : null);
  const livenessError = submitLiveness.error ?? (livenessFailure ? new Error(livenessFailure) : null);
  const isLoading = statusQuery.isPending || countriesQuery.isPending;
  const loadError = statusQuery.error ?? countriesQuery.error;

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Page Header + Breadcrumb */}
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Complete KYC
          </h1>
          <nav aria-label="Breadcrumb" className="mt-1 flex items-center gap-2 text-xs">
            <Link to="/app" className="font-medium text-brand hover:underline">
              Dashboard
            </Link>
            <span className="text-ink-faint">/</span>
            <span className="text-ink-muted">Onboarding</span>
          </nav>
        </div>

        {/* Outer Two-Column Card */}
        <div className="rounded-3xl border border-border-subtle bg-surface p-4 sm:p-5 shadow-xs">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[290px_1fr]">
            <KycStepperSidebar
              activeStep={activeStep}
              completedSteps={completedSteps}
              onSelectStep={goToStep}
            />

            <section className="rounded-2xl border border-border-subtle bg-surface p-5 sm:p-8 flex flex-col justify-between">
              {/* Top Step Controls (hidden on the approved / in-review result) */}
              <div className={result ? 'hidden' : 'flex items-center justify-between border-b border-surface-muted pb-4 mb-6'}>
                <button
                  type="button"
                  onClick={handlePrevious}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-ink"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                  <span>Previous</span>
                </button>

                <button
                  type="button"
                  onClick={handleSkip}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:text-brand-hover"
                >
                  <span>Skip step</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
              </div>

              {/* Active Step Content */}
              <div className="mx-auto w-full max-w-xl flex-1">
                {isLoading ? (
                  <div className="flex h-64 items-center justify-center">
                    <div className="h-7 w-7 animate-spin rounded-full border-3 border-brand border-t-transparent" />
                  </div>
                ) : loadError ? (
                  <div className="flex h-64 flex-col items-center justify-center gap-4 text-center">
                    <FormAlert error={loadError} fallback="Unable to load your KYC progress." />
                    <Button
                      variant="secondary"
                      className="h-10 px-4 text-sm"
                      onClick={() => {
                        void statusQuery.refetch();
                        void countriesQuery.refetch();
                      }}
                    >
                      Try again
                    </Button>
                  </div>
                ) : result === 'approved' ? (
                  <KycResultPanel
                    tone="success"
                    title="Identity verified"
                    description="Your KYC is approved. Your dedicated salary account and split rules are unlocked."
                    details={[
                      ['ID type', methodName],
                      ['ID number', progress?.identity.maskedIdNumber],
                      ['Phone number', progress?.profile.phoneNumber],
                    ]}
                  />
                ) : result === 'review' ? (
                  <KycResultPanel
                    tone="review"
                    title="Verification in review"
                    description="We've received your details and are confirming them. We'll notify you as soon as it's done."
                    details={[['ID type', methodName]]}
                  />
                ) : activeStep === 'profile' ? (
                  <ProfileBasicsStep
                    countries={countries}
                    initialCountryCode={countryCode}
                    initialPhoneNumber={progress?.profile.phoneNumber ?? ''}
                    isSubmitting={updateProfile.isPending}
                    submitError={updateProfile.error}
                    onSubmit={(values) =>
                      updateProfile.mutate(values, { onSuccess: () => goToStep('identity') })
                    }
                  />
                ) : activeStep === 'identity' ? (
                  <IdentityVerificationStep
                    countryCode={countryCode}
                    isSubmitting={verifyNigeria.isPending || uploadInternational.isPending}
                    submitError={identityError}
                    onSubmitNigeria={(values) => {
                      uploadInternational.reset();
                      verifyNigeria.mutate(values, {
                        onSuccess: (res) => {
                          setMethodLabel(DOCUMENT_LABELS[values.method]);
                          // Stay on this step when the check failed; its reason shows from the refreshed status.
                          if (!toKycProgress(res).identity.failed) goToStep('liveness');
                        },
                      });
                    }}
                    onSubmitInternational={(values) => {
                      verifyNigeria.reset();
                      uploadInternational.mutate(values, {
                        onSuccess: (res) => {
                          setMethodLabel(DOCUMENT_LABELS[values.documentType]);
                          if (!toKycProgress(res).identity.failed) goToStep('liveness');
                        },
                      });
                    }}
                  />
                ) : (
                  <LivenessStep
                    isSubmitting={submitLiveness.isPending}
                    submitError={livenessError}
                    onSubmit={(selfie) =>
                      submitLiveness.mutate(selfie, {
                        onSuccess: (res) => {
                          const next = toKycProgress(res);
                          if (next.liveness.failed) return; // reason shows from the refreshed status
                          setApprovedModal({ open: true, pendingReview: !next.approved });
                        },
                      })
                    }
                  />
                )}
              </div>
            </section>
          </div>
        </div>
      </div>

      <IdentityApprovedModal
        isOpen={approvedModal.open}
        isPendingReview={approvedModal.pendingReview}
        methodLabel={methodLabel}
        onContinue={() => {
          setApprovedModal({ open: false, pendingReview: false });
          const state: DashboardLocationState = { openSetup: true };
          navigate('/app', { replace: true, state });
        }}
      />
    </AppShell>
  );
}
