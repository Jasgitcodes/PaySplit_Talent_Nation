import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { splitRulesApi } from './split-rules.api';
import { invalidateOnboarding } from '../../setup/api/setup.queries';
import { walletKeys } from '../../wallets/api/wallets.queries';
import { beneficiaryKeys } from '../../beneficiaries/api/beneficiaries.queries';
import type { SplitRuleListParams } from '../types/split-rule.types';

export const splitRuleKeys = {
  all: ['split-rules'] as const,
  list: (params: SplitRuleListParams) => [...splitRuleKeys.all, 'list', params] as const,
  summary: () => [...splitRuleKeys.all, 'summary'] as const,
};

export function useSplitRulesQuery(params: SplitRuleListParams, enabled = true) {
  return useQuery({
    queryKey: splitRuleKeys.list(params),
    queryFn: () => splitRulesApi.list(params),
    placeholderData: keepPreviousData,
    enabled,
  });
}

/** Salary baseline, total allocated, remainder and the allocation bar. */
export function useSplitRulesSummaryQuery() {
  return useQuery({ queryKey: splitRuleKeys.summary(), queryFn: splitRulesApi.summary });
}

/** Deleting a rule keeps its history; the destination stays. */
export function useDeleteSplitRuleMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: splitRulesApi.remove,
    meta: { successMessage: 'Split rule deleted' },
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: splitRuleKeys.all }),
        queryClient.invalidateQueries({ queryKey: walletKeys.all }),
        queryClient.invalidateQueries({ queryKey: beneficiaryKeys.all }),
        invalidateOnboarding(queryClient),
      ]),
  });
}

export function useUpdateSplitRuleMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: splitRulesApi.update,
    meta: {
      successMessage: (_data, variables) => {
        const status = (variables as { status?: string }).status;
        if (status === 'paused') return 'Split rule paused';
        if (status === 'active') return 'Split rule resumed';
        return 'Split rule updated';
      },
    },
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: splitRuleKeys.all }),
        queryClient.invalidateQueries({ queryKey: walletKeys.all }),
        queryClient.invalidateQueries({ queryKey: beneficiaryKeys.all }),
        invalidateOnboarding(queryClient),
      ]),
  });
}

export function useCreateSplitRuleMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: splitRulesApi.create,
    meta: { successMessage: 'Split rule created. It will run on your next salary.' },
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: splitRuleKeys.all }),
        // Wallet and beneficiary details show their linked rule.
        queryClient.invalidateQueries({ queryKey: walletKeys.all }),
        queryClient.invalidateQueries({ queryKey: beneficiaryKeys.all }),
        invalidateOnboarding(queryClient),
      ]),
  });
}
