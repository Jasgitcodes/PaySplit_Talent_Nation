import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { kycApi } from './kyc.api';
import { authKeys } from '../../auth/api/auth.queries';
import type { KycStatusResponse } from '../types/kyc.types';

export const kycKeys = {
  all: ['kyc'] as const,
  countries: () => [...kycKeys.all, 'countries'] as const,
  status: () => [...kycKeys.all, 'status'] as const,
};

export function useKycCountriesQuery() {
  return useQuery({
    queryKey: kycKeys.countries(),
    queryFn: kycApi.getCountries,
    staleTime: Infinity, // static reference data
  });
}

export function useKycStatusQuery() {
  return useQuery({
    queryKey: kycKeys.status(),
    queryFn: kycApi.getStatus,
  });
}

/**
 * After any KYC step, refetch the KYC status (drives the stepper) and /auth/me (the user's
 * onboarding status). Returning the promise keeps the mutation pending until both are fresh,
 * so the next step renders with up-to-date data.
 */
function useKycStepMutation<TVariables>(mutationFn: (variables: TVariables) => Promise<KycStatusResponse>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: kycKeys.status() }),
        queryClient.invalidateQueries({ queryKey: authKeys.me() }),
      ]),
  });
}

export const useUpdateKycProfileMutation = () => useKycStepMutation(kycApi.updateProfile);
export const useVerifyNigeriaIdentityMutation = () => useKycStepMutation(kycApi.verifyNigeriaIdentity);
export const useUploadInternationalIdentityMutation = () =>
  useKycStepMutation(kycApi.uploadInternationalIdentity);
export const useSubmitLivenessMutation = () => useKycStepMutation(kycApi.submitLiveness);
