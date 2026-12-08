import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { walletsApi } from './wallets.api';
import { toWalletView } from './wallets.normalize';
import { invalidateOnboarding, dashboardKeys } from '../../setup/api/setup.queries';
import type { WalletActivityParams, WalletTransactionParams } from '../types/wallet.types';

export const walletKeys = {
  all: ['wallets'] as const,
  list: () => [...walletKeys.all, 'list'] as const,
  detail: (id: string) => [...walletKeys.all, 'detail', id] as const,
  activity: (params: WalletActivityParams) => [...walletKeys.all, 'activity', params] as const,
  transactions: (id: string, params: WalletTransactionParams) =>
    [...walletKeys.all, 'transactions', id, params] as const,
};

/** Raw wallets (used by the setup wizard's rule step). */
export function useWalletsQuery() {
  return useQuery({ queryKey: walletKeys.list(), queryFn: walletsApi.list });
}

/** Same request as useWalletsQuery, normalised for the wallet cards. */
export function useWalletViewsQuery() {
  return useQuery({
    queryKey: walletKeys.list(),
    queryFn: walletsApi.list,
    select: (wallets) => wallets.map(toWalletView),
  });
}

export function useWalletQuery(id: string) {
  return useQuery({ queryKey: walletKeys.detail(id), queryFn: () => walletsApi.get(id), enabled: Boolean(id) });
}

export function useWalletActivityQuery(params: WalletActivityParams) {
  return useQuery({
    queryKey: walletKeys.activity(params),
    queryFn: () => walletsApi.activity(params),
    placeholderData: keepPreviousData,
  });
}

export function useWalletTransactionsQuery(id: string, params: WalletTransactionParams) {
  return useQuery({
    queryKey: walletKeys.transactions(id, params),
    queryFn: () => walletsApi.transactions({ id, ...params }),
    placeholderData: keepPreviousData,
    enabled: Boolean(id),
  });
}

export function useCreateWalletMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: walletsApi.create,
    meta: { successMessage: 'Wallet created' },
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: walletKeys.all }),
        invalidateOnboarding(queryClient),
      ]),
  });
}

export function useUpdateWalletMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: walletsApi.update,
    meta: { successMessage: 'Wallet updated' },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: walletKeys.all }),
  });
}

export function useDeleteWalletMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: walletsApi.remove,
    meta: { successMessage: 'Wallet deleted' },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: walletKeys.detail(id) });
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: walletKeys.all }),
        // Its split rule is deleted with it.
        queryClient.invalidateQueries({ queryKey: ['split-rules'] }),
        invalidateOnboarding(queryClient),
      ]);
    },
  });
}

/** Moving money changes the wallet, the salary account balance and the transaction history. */
export function useMoveWalletFundsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: walletsApi.move,
    // No toast: the modal's own "done" step confirms the transfer.
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: walletKeys.all }),
        queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
        queryClient.invalidateQueries({ queryKey: ['salary-account'] }),
        queryClient.invalidateQueries({ queryKey: ['transactions'] }),
      ]),
  });
}
