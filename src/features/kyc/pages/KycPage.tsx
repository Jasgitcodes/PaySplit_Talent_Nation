import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AppShell } from '../../../components/layout/AppShell';
import { KycStepperSidebar, type KycStepId } from '../components/KycStepperSidebar';
import { ProfileBasicsStep } from '../components/ProfileBasicsStep';
import { IdentityVerificationStep } from '../components/IdentityVerificationStep';
import { LivenessStep } from '../components/LivenessStep';
import { IdentityApprovedModal } from '../components/IdentityApprovedModal';
import { kycApi } from '../api/kyc.api';
import { getApiErrorMessage } from '../../../lib/api-client';
import { useAuth } from '../../auth/hooks/useAuth';
import type { KycCountry } from '../types/kyc.types';

const FALLBACK_COUNTRIES: KycCountry[] = [
  { code: 'NG', name: 'Nigeria', dialCode: '+234', currency: 'NGN' },
  { code: 'GH', name: 'Ghana', dialCode: '+233', currency: 'GHS' },
  { code: 'KE', name: 'Kenya', dialCode: '+254', currency: 'KES' },
  { code: 'ZA', name: 'South Africa', dialCode: '+27', currency: 'ZAR' },
  { code: 'GB', name: 'United Kingdom', dialCode: '+44', currency: 'GBP' },
  { code: 'US', name: 'United States', dialCode: '+1', currency: 'USD' },
];

export function KycPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { refreshMe } = useAuth();

  const [stepOverride, setStepOverride] = useState<KycStepId | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<string>('NG');
  const [methodLabel, setMethodLabel] = useState<string>('BVN');
  const [modalState, setModalState] = useState<{ open: boolean; pendingReview: boolean }>({
    open: false,
    pendingReview: false,
  });

  const countriesQuery = useQuery({
    queryKey: ['kyc', 'countries'],
    queryFn: kycApi.getCountries,
  });

  const statusQuery = useQuery({
    queryKey: ['kyc', 'status'],
    queryFn: kycApi.getStatus,
  });

  const countries =
    countriesQuery.data && countriesQuery.data.length > 0
      ? countriesQuery.data
      : FALLBACK_COUNTRIES;

  const statusData = statusQuery.data;

  const completedSteps = useMemo<Record<KycStepId, boolean>>(
    () => ({
      profile: Boolean(statusData?.profileCompleted),
      identity: Boolean(statusData?.identityCompleted),
      liveness: Boolean(statusData?.livenessCompleted),
    }),
    [statusData],
  );

  const inferredStep: KycStepId = useMemo(() => {
    if (!statusData) return 'profile';
    if (!statusData.profileCompleted) return 'profile';
    if (!statusData.identityCompleted) return 'identity';
    return 'liveness';
  }, [statusData]);

  const activeStep = stepOverride ?? inferredStep;
  const effectiveCountry = statusData?.countryCode || selectedCountry;

  const handlePrevious = () => {
    if (activeStep === 'liveness') setStepOverride('identity');
    else if (activeStep === 'identity') setStepOverride('profile');
    else navigate('/app');
  };

  const handleSkip = () => {
    if (activeStep === 'profile') setStepOverride('identity');
    else if (activeStep === 'identity') setStepOverride('liveness');
    else navigate('/app');
  };

  const handleProfileSubmit = async (values: { countryCode: string; phoneNumber: string }) => {
    try {
      await kycApi.updateProfile(values);
      setSelectedCountry(values.countryCode);
      await queryClient.invalidateQueries({ queryKey: ['kyc', 'status'] });
      setStepOverride('identity');
    } catch (err) {
      throw new Error(getApiErrorMessage(err, 'Unable to save profile basics.'), { cause: err });
    }
  };

  const handleNigeriaSubmit = async (values: { method: 'bvn' | 'nin'; idNumber: string }) => {
    try {
      await kycApi.verifyNigeriaIdentity(values);
      setMethodLabel(values.method.toUpperCase());
      await queryClient.invalidateQueries({ queryKey: ['kyc', 'status'] });
      setStepOverride('liveness');
    } catch (err) {
      throw new Error(getApiErrorMessage(err, 'Unable to verify identity number.'), { cause: err });
    }
  };

  const handleInternationalSubmit = async (values: {
    documentType: 'passport' | 'drivers_license';
    front: File;
    back?: File;
  }) => {
    try {
      await kycApi.uploadInternationalIdentity(values);
      setMethodLabel(values.documentType === 'passport' ? 'Passport' : "Driver's License");
      await queryClient.invalidateQueries({ queryKey: ['kyc', 'status'] });
      setStepOverride('liveness');
    } catch (err) {
      throw new Error(getApiErrorMessage(err, 'Unable to upload identity document.'), { cause: err });
    }
  };

  const handleLivenessSubmit = async (selfie: File | Blob) => {
    try {
      const res = await kycApi.submitLiveness(selfie);
      await queryClient.invalidateQueries({ queryKey: ['kyc', 'status'] });
      await refreshMe();
      const overall = String(res.overallStatus ?? res.status ?? '').toLowerCase();
      setModalState({
        open: true,
        pendingReview: overall.includes('pending'),
      });
    } catch (err) {
      throw new Error(getApiErrorMessage(err, 'Liveness verification failed. Please try again.'), {
        cause: err,
      });
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Page Header + Breadcrumb */}
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#101828]">
            Complete KYC
          </h1>
          <nav aria-label="Breadcrumb" className="mt-1 flex items-center gap-2 text-xs">
            <Link to="/app" className="font-medium text-[#26A4FF] hover:underline">
              Dashboard
            </Link>
            <span className="text-[#98A2B3]">/</span>
            <span className="text-[#667085]">Onboarding</span>
          </nav>
        </div>

        {/* Outer Two-Column Card */}
        <div className="rounded-3xl border border-[#EAECF0] bg-white p-4 sm:p-5 shadow-xs">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[290px_1fr]">
            <KycStepperSidebar
              activeStep={activeStep}
              completedSteps={completedSteps}
              onSelectStep={(step) => setStepOverride(step)}
            />

            <section className="rounded-2xl border border-[#EAECF0] bg-white p-5 sm:p-8 flex flex-col justify-between">
              {/* Top Step Controls */}
              <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-4 mb-6">
                <button
                  type="button"
                  onClick={handlePrevious}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475467] hover:text-[#101828]"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                  <span>Previous</span>
                </button>

                <button
                  type="button"
                  onClick={handleSkip}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#26A4FF] hover:text-[#1693EE]"
                >
                  <span>Skip step</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
              </div>

              {/* Active Step Content */}
              <div className="mx-auto w-full max-w-xl flex-1">
                {statusQuery.isLoading ? (
                  <div className="flex h-64 items-center justify-center">
                    <div className="h-7 w-7 animate-spin rounded-full border-3 border-[#26A4FF] border-t-transparent" />
                  </div>
                ) : activeStep === 'profile' ? (
                  <ProfileBasicsStep
                    countries={countries}
                    initialCountryCode={effectiveCountry}
                    initialPhoneNumber={statusData?.phoneNumber ?? ''}
                    onSubmit={handleProfileSubmit}
                  />
                ) : activeStep === 'identity' ? (
                  <IdentityVerificationStep
                    countryCode={effectiveCountry}
                    onSubmitNigeria={handleNigeriaSubmit}
                    onSubmitInternational={handleInternationalSubmit}
                  />
                ) : (
                  <LivenessStep onSubmit={handleLivenessSubmit} />
                )}
              </div>
            </section>
          </div>
        </div>
      </div>

      <IdentityApprovedModal
        isOpen={modalState.open}
        isPendingReview={modalState.pendingReview}
        methodLabel={methodLabel}
        onContinue={() => {
          setModalState({ open: false, pendingReview: false });
          navigate('/app', { replace: true });
        }}
      />
    </AppShell>
  );
}
