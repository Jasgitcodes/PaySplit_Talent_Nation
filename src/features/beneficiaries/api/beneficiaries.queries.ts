import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { beneficiariesApi, type BeneficiaryListParams } from './beneficiaries.api';
import { invalidateOnboarding } from '../../setup/api/setup.queries';
import type { BeneficiaryTransactionParams } from '../types/beneficiary.types';

export const beneficiaryKeys = {
  all: ['beneficiaries'] as const,
  list: (params: BeneficiaryListParams) => [...beneficiaryKeys.all, 'list', params] as const,
  page: (params: BeneficiaryListParams) => [...beneficiaryKeys.all, 'list', 'page', params] as const,
  detail: (id: string) => [...beneficiaryKeys.all, 'detail', id] as const,
  transactions: (id: string, params: BeneficiaryTransactionParams) =>
    [...beneficiaryKeys.all, 'transactions', id, params] as const,
  resolve: (bankCode: string, accountNumber: string) =>
    [...beneficiaryKeys.all, 'resolve', bankCode, accountNumber] as const,
};

export function useBeneficiariesQuery(params: BeneficiaryListParams = { limit: 100 }) {
  return useQuery({
    queryKey: beneficiaryKeys.list(params),
    queryFn: () => beneficiariesApi.list(params),
  });
}

export function useBeneficiaryPageQuery(params: BeneficiaryListParams) {
  return useQuery({
    queryKey: beneficiaryKeys.page(params),
    queryFn: () => beneficiariesApi.listPage(params),
    placeholderData: keepPreviousData,
  });
}

export function useBeneficiaryQuery(id: string) {
  return useQuery({
    queryKey: beneficiaryKeys.detail(id),
    queryFn: () => beneficiariesApi.get(id),
    enabled: Boolean(id),
  });
}

export function useBeneficiaryTransactionsQuery(id: string, params: BeneficiaryTransactionParams) {
  return useQuery({
    queryKey: beneficiaryKeys.transactions(id, params),
    queryFn: () => beneficiariesApi.transactions({ id, ...params }),
    placeholderData: keepPreviousData,
    enabled: Boolean(id),
  });
}

export const isValidNuban = (accountNumber: string) => /^\d{10}$/.test(accountNumber);

/**
 * Looks up the account holder's name once a bank is chosen and all 10 digits are typed
 * (the "Ali Dabbs ✓" line). The backend caches results for 30 minutes, so this does too.
 */
export function useResolveAccountQuery(bankCode: string, accountNumber: string) {
  return useQuery({
    queryKey: beneficiaryKeys.resolve(bankCode, accountNumber),
    queryFn: () => beneficiariesApi.resolve({ bankCode, accountNumber }),
    enabled: Boolean(bankCode) && isValidNuban(accountNumber),
    staleTime: 30 * 60 * 1000,
  });
}

export function useCreateBeneficiaryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: beneficiariesApi.create,
    meta: { successMessage: 'Beneficiary added' },
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: [...beneficiaryKeys.all, 'list'] }),
        invalidateOnboarding(queryClient),
      ]),
  });
}

export function useUpdateBeneficiaryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: beneficiariesApi.update,
    meta: {
      successMessage: (_data, variables) => {
        const status = (variables as { status?: string }).status;
        if (status === 'paused') return 'Beneficiary paused. Splits will skip them.';
        if (status === 'active') return 'Beneficiary resumed';
        return 'Beneficiary updated';
      },
    },
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: beneficiaryKeys.all }),
        // Pausing a beneficiary changes what the split-rule summary allocates.
        queryClient.invalidateQueries({ queryKey: ['split-rules'] }),
      ]),
  });
}

export function useDeleteBeneficiaryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: beneficiariesApi.remove,
    meta: { successMessage: 'Beneficiary removed' },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: beneficiaryKeys.detail(id) });
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: beneficiaryKeys.all }),
        queryClient.invalidateQueries({ queryKey: ['split-rules'] }),
        invalidateOnboarding(queryClient),
      ]);
    },
  });
}
