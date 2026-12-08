import { apiClient } from '../../../lib/api-client';
import { toList, unwrapEntity } from '../../../lib/list';
import { toPage } from '../../../lib/pagination';
import { toLedgerEntry } from '../../destinations/types/ledger-entry';
import { toBeneficiaryDetail, toBeneficiaryView } from './beneficiaries.normalize';
import type {
  Beneficiary,
  BeneficiaryTransactionParams,
  CreateBeneficiaryDto,
  ResolveAccountDto,
  ResolvedAccount,
  UpdateBeneficiaryDto,
} from '../types/beneficiary.types';

export interface BeneficiaryListParams {
  page?: number;
  limit?: number;
  status?: 'all' | 'active' | 'paused';
  search?: string;
}

const withoutEmpty = <T extends object>(params: T) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined)) as Partial<T>;

export const beneficiariesApi = {
  list: (params: BeneficiaryListParams = {}) =>
    apiClient
      .get<unknown>('/api/v1/beneficiaries', { params })
      .then((r) => toList<Beneficiary>(r.data, 'beneficiaries')),

  /** The "All Beneficiary" table: one page, with totals for "Showing 5 of 7". */
  listPage: (params: BeneficiaryListParams) =>
    apiClient.get<unknown>('/api/v1/beneficiaries', { params: withoutEmpty(params) }).then((r) => {
      const page = toPage<unknown>(r.data, params, 'beneficiaries');
      return { ...page, items: page.items.map(toBeneficiaryView) };
    }),

  get: (id: string) =>
    apiClient.get<unknown>(`/api/v1/beneficiaries/${id}`).then((r) => toBeneficiaryDetail(r.data)),

  resolve: (dto: ResolveAccountDto) =>
    apiClient.post<ResolvedAccount>('/api/v1/beneficiaries/resolve', dto).then((r) => r.data),

  create: (dto: CreateBeneficiaryDto) =>
    apiClient
      .post<unknown>('/api/v1/beneficiaries', dto)
      .then((r) => unwrapEntity<Beneficiary>(r.data, 'beneficiary')),

  update: ({ id, ...dto }: UpdateBeneficiaryDto & { id: string }) =>
    apiClient
      .patch<unknown>(`/api/v1/beneficiaries/${id}`, dto)
      .then((r) => unwrapEntity<Beneficiary>(r.data, 'beneficiary')),

  /** Its split rule is deleted too; past transfers stay in the history. */
  remove: (id: string) => apiClient.delete<unknown>(`/api/v1/beneficiaries/${id}`).then((r) => r.data),

  transactions: ({ id, ...params }: BeneficiaryTransactionParams & { id: string }) =>
    apiClient
      .get<unknown>(`/api/v1/beneficiaries/${id}/transactions`, { params: withoutEmpty(params) })
      .then((r) => {
        const page = toPage<unknown>(r.data, params, 'transactions', 'transfers');
        return { ...page, items: page.items.map((item) => toLedgerEntry(item, 'out')) };
      }),
};
