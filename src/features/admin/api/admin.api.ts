import { apiClient } from '../../../lib/api-client';
import { toList } from '../../../lib/list';
import { toPage, type Page } from '../../../lib/pagination';
import {
  toAdminOverview,
  toAdminProfile,
  toAdminSalaryPaymentDetail,
  toAdminSalaryPaymentRow,
  toAdminUserBeneficiaryRow,
  toAdminUserDetail,
  toAdminUserRow,
  toAdminUserSplitRuleRow,
  toAdminUserTransactionRow,
  toAdminUserVerification,
  toAdminUserWalletActivityRow,
  toAdminUserWalletCard,
} from './admin.normalize';
import type {
  AdminOverview,
  AdminProfile,
  AdminSalaryPaymentDetail,
  AdminSalaryPaymentRow,
  AdminSalaryPaymentsParams,
  AdminUserBeneficiariesParams,
  AdminUserBeneficiaryRow,
  AdminUserDetail,
  AdminUserListParams,
  AdminUserRow,
  AdminUserSplitRuleRow,
  AdminUserSplitRulesParams,
  AdminUserTransactionRow,
  AdminUserTransactionsParams,
  AdminUserVerification,
  AdminUserWalletActivityParams,
  AdminUserWalletActivityRow,
  AdminUserWalletCard,
  UpdateAdminProfilePayload,
} from '../types/admin.types';

function cleanParams<T extends object>(params: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== ''),
  ) as Partial<T>;
}

export const adminApi = {
  getOverview: (): Promise<AdminOverview> =>
    apiClient.get<unknown>('/api/v1/admin/overview').then((r) => toAdminOverview(r.data)),

  getMe: (): Promise<AdminProfile> =>
    apiClient.get<unknown>('/api/v1/admin/me').then((r) => toAdminProfile(r.data)),

  updateMe: (payload: UpdateAdminProfilePayload): Promise<AdminProfile> =>
    apiClient.patch<unknown>('/api/v1/admin/me', payload).then((r) => toAdminProfile(r.data)),

  listUsers: (params: AdminUserListParams = {}): Promise<Page<AdminUserRow>> =>
    apiClient
      .get<unknown>('/api/v1/admin/users', { params: cleanParams(params) })
      .then((r) => {
        const page = toPage<unknown>(r.data, params, 'users');
        return { ...page, items: page.items.map(toAdminUserRow) };
      }),

  getUser: (id: string): Promise<AdminUserDetail> =>
    apiClient.get<unknown>(`/api/v1/admin/users/${encodeURIComponent(id)}`).then((r) => toAdminUserDetail(r.data)),

  getUserVerification: (id: string): Promise<AdminUserVerification> =>
    apiClient
      .get<unknown>(`/api/v1/admin/users/${encodeURIComponent(id)}/verification`)
      .then((r) => toAdminUserVerification(r.data)),

  listUserTransactions: (
    id: string,
    params: AdminUserTransactionsParams = {},
  ): Promise<Page<AdminUserTransactionRow>> =>
    apiClient
      .get<unknown>(`/api/v1/admin/users/${encodeURIComponent(id)}/transactions`, {
        params: cleanParams(params),
      })
      .then((r) => {
        const page = toPage<unknown>(r.data, params, 'transactions');
        return { ...page, items: page.items.map(toAdminUserTransactionRow) };
      }),

  getUserTransaction: (id: string, reference: string): Promise<AdminUserTransactionRow> =>
    apiClient
      .get<unknown>(
        `/api/v1/admin/users/${encodeURIComponent(id)}/transactions/${encodeURIComponent(reference)}`,
      )
      .then((r) => toAdminUserTransactionRow(r.data)),

  listUserSplitRules: (
    id: string,
    params: AdminUserSplitRulesParams = {},
  ): Promise<Page<AdminUserSplitRuleRow>> =>
    apiClient
      .get<unknown>(`/api/v1/admin/users/${encodeURIComponent(id)}/split-rules`, {
        params: cleanParams(params),
      })
      .then((r) => {
        const page = toPage<unknown>(r.data, params, 'splitRules', 'rules');
        return { ...page, items: page.items.map(toAdminUserSplitRuleRow) };
      }),

  listUserWallets: (id: string): Promise<AdminUserWalletCard[]> =>
    apiClient
      .get<unknown>(`/api/v1/admin/users/${encodeURIComponent(id)}/wallets`)
      .then((r) => toList<unknown>(r.data, 'wallets').map(toAdminUserWalletCard)),

  listUserWalletActivity: (
    id: string,
    params: AdminUserWalletActivityParams = {},
  ): Promise<Page<AdminUserWalletActivityRow>> =>
    apiClient
      .get<unknown>(`/api/v1/admin/users/${encodeURIComponent(id)}/wallets/activity`, {
        params: cleanParams(params),
      })
      .then((r) => {
        const page = toPage<unknown>(r.data, params, 'activity', 'transactions');
        return { ...page, items: page.items.map(toAdminUserWalletActivityRow) };
      }),

  listUserBeneficiaries: (
    id: string,
    params: AdminUserBeneficiariesParams = {},
  ): Promise<Page<AdminUserBeneficiaryRow>> =>
    apiClient
      .get<unknown>(`/api/v1/admin/users/${encodeURIComponent(id)}/beneficiaries`, {
        params: cleanParams(params),
      })
      .then((r) => {
        const page = toPage<unknown>(r.data, params, 'beneficiaries');
        return { ...page, items: page.items.map(toAdminUserBeneficiaryRow) };
      }),

  listSalaryPayments: (params: AdminSalaryPaymentsParams = {}): Promise<Page<AdminSalaryPaymentRow>> =>
    apiClient
      .get<unknown>('/api/v1/admin/salary-payments', { params: cleanParams(params) })
      .then((r) => {
        const page = toPage<unknown>(r.data, params, 'salaryPayments', 'payments');
        return { ...page, items: page.items.map(toAdminSalaryPaymentRow) };
      }),

  getSalaryPayment: (reference: string): Promise<AdminSalaryPaymentDetail> =>
    apiClient
      .get<unknown>(`/api/v1/admin/salary-payments/${encodeURIComponent(reference)}`)
      .then((r) => toAdminSalaryPaymentDetail(r.data)),
};
