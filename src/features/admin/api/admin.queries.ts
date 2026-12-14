import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi } from './admin.api';
import type {
  AdminSalaryPaymentsParams,
  AdminUserBeneficiariesParams,
  AdminUserListParams,
  AdminUserSplitRulesParams,
  AdminUserTransactionsParams,
  AdminUserWalletActivityParams,
  UpdateAdminProfilePayload,
} from '../types/admin.types';

export const adminKeys = {
  all: ['admin'] as const,
  overview: () => [...adminKeys.all, 'overview'] as const,
  me: () => [...adminKeys.all, 'me'] as const,
  users: (params: AdminUserListParams) => [...adminKeys.all, 'users', params] as const,
  user: (id: string) => [...adminKeys.all, 'user', id] as const,
  userVerification: (id: string) => [...adminKeys.all, 'user', id, 'verification'] as const,
  userTransactions: (id: string, params: AdminUserTransactionsParams) =>
    [...adminKeys.all, 'user', id, 'transactions', params] as const,
  userTransaction: (id: string, reference: string) =>
    [...adminKeys.all, 'user', id, 'transaction', reference] as const,
  userSplitRules: (id: string, params: AdminUserSplitRulesParams) =>
    [...adminKeys.all, 'user', id, 'split-rules', params] as const,
  userWallets: (id: string) => [...adminKeys.all, 'user', id, 'wallets'] as const,
  userWalletActivity: (id: string, params: AdminUserWalletActivityParams) =>
    [...adminKeys.all, 'user', id, 'wallets-activity', params] as const,
  userBeneficiaries: (id: string, params: AdminUserBeneficiariesParams) =>
    [...adminKeys.all, 'user', id, 'beneficiaries', params] as const,
  salaryPayments: (params: AdminSalaryPaymentsParams) =>
    [...adminKeys.all, 'salary-payments', params] as const,
  salaryPayment: (reference: string) => [...adminKeys.all, 'salary-payment', reference] as const,
};

export function useAdminOverviewQuery() {
  return useQuery({
    queryKey: adminKeys.overview(),
    queryFn: () => adminApi.getOverview(),
  });
}

export function useAdminMeQuery() {
  return useQuery({
    queryKey: adminKeys.me(),
    queryFn: () => adminApi.getMe(),
  });
}

export function useUpdateAdminMeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateAdminProfilePayload) => adminApi.updateMe(payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(adminKeys.me(), updated);
    },
    meta: { successMessage: 'Profile updated' },
  });
}

export function useAdminUsersQuery(params: AdminUserListParams) {
  return useQuery({
    queryKey: adminKeys.users(params),
    queryFn: () => adminApi.listUsers(params),
    placeholderData: keepPreviousData,
  });
}

export function useAdminUserDetailQuery(id: string) {
  return useQuery({
    queryKey: adminKeys.user(id),
    queryFn: () => adminApi.getUser(id),
    enabled: Boolean(id),
  });
}

export function useAdminUserVerificationQuery(id: string) {
  return useQuery({
    queryKey: adminKeys.userVerification(id),
    queryFn: () => adminApi.getUserVerification(id),
    enabled: Boolean(id),
  });
}

export function useAdminUserTransactionsQuery(id: string, params: AdminUserTransactionsParams) {
  return useQuery({
    queryKey: adminKeys.userTransactions(id, params),
    queryFn: () => adminApi.listUserTransactions(id, params),
    enabled: Boolean(id),
    placeholderData: keepPreviousData,
  });
}

export function useAdminUserTransactionDetailQuery(id: string, reference: string | null) {
  return useQuery({
    queryKey: adminKeys.userTransaction(id, reference ?? ''),
    queryFn: () => adminApi.getUserTransaction(id, reference ?? ''),
    enabled: Boolean(id && reference),
  });
}

export function useAdminUserSplitRulesQuery(id: string, params: AdminUserSplitRulesParams) {
  return useQuery({
    queryKey: adminKeys.userSplitRules(id, params),
    queryFn: () => adminApi.listUserSplitRules(id, params),
    enabled: Boolean(id),
    placeholderData: keepPreviousData,
  });
}

export function useAdminUserWalletsQuery(id: string) {
  return useQuery({
    queryKey: adminKeys.userWallets(id),
    queryFn: () => adminApi.listUserWallets(id),
    enabled: Boolean(id),
  });
}

export function useAdminUserWalletActivityQuery(id: string, params: AdminUserWalletActivityParams) {
  return useQuery({
    queryKey: adminKeys.userWalletActivity(id, params),
    queryFn: () => adminApi.listUserWalletActivity(id, params),
    enabled: Boolean(id),
    placeholderData: keepPreviousData,
  });
}

export function useAdminUserBeneficiariesQuery(id: string, params: AdminUserBeneficiariesParams) {
  return useQuery({
    queryKey: adminKeys.userBeneficiaries(id, params),
    queryFn: () => adminApi.listUserBeneficiaries(id, params),
    enabled: Boolean(id),
    placeholderData: keepPreviousData,
  });
}

export function useAdminSalaryPaymentsQuery(params: AdminSalaryPaymentsParams) {
  return useQuery({
    queryKey: adminKeys.salaryPayments(params),
    queryFn: () => adminApi.listSalaryPayments(params),
    placeholderData: keepPreviousData,
  });
}

export function useAdminSalaryPaymentDetailQuery(reference: string | null) {
  return useQuery({
    queryKey: adminKeys.salaryPayment(reference ?? ''),
    queryFn: () => adminApi.getSalaryPayment(reference ?? ''),
    enabled: Boolean(reference),
  });
}
