import { apiClient } from '../../../lib/api-client';
import { toList, unwrapEntity } from '../../../lib/list';
import { toPage } from '../../../lib/pagination';
import { toLedgerEntry } from '../../destinations/types/ledger-entry';
import { toWalletDetail } from './wallets.normalize';
import type {
  CreateWalletDto,
  MoveWalletFundsDto,
  UpdateWalletDto,
  Wallet,
  WalletActivityParams,
  WalletTransactionParams,
} from '../types/wallet.types';

const withoutEmpty = <T extends object>(params: T) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined)) as Partial<T>;

export const walletsApi = {
  list: () => apiClient.get<unknown>('/api/v1/wallets').then((r) => toList<Wallet>(r.data, 'wallets')),

  create: (dto: CreateWalletDto) =>
    apiClient.post<unknown>('/api/v1/wallets', dto).then((r) => unwrapEntity<Wallet>(r.data, 'wallet')),

  get: (id: string) => apiClient.get<unknown>(`/api/v1/wallets/${id}`).then((r) => toWalletDetail(r.data)),

  update: ({ id, ...dto }: UpdateWalletDto & { id: string }) =>
    apiClient.patch<unknown>(`/api/v1/wallets/${id}`, dto).then((r) => unwrapEntity<Wallet>(r.data, 'wallet')),

  /** Only empty wallets can be deleted (409 WALLET_NOT_EMPTY); the linked rule goes too. */
  remove: (id: string) => apiClient.delete<unknown>(`/api/v1/wallets/${id}`).then((r) => r.data),

  /** "Move" back to the salary account; 422 INSUFFICIENT_BALANCE above the available balance. */
  move: ({ id, ...dto }: MoveWalletFundsDto & { id: string }) =>
    apiClient.post<unknown>(`/api/v1/wallets/${id}/move`, dto).then((r) => r.data),

  activity: (params: WalletActivityParams) =>
    apiClient
      .get<unknown>('/api/v1/wallets/activity', { params: withoutEmpty(params) })
      .then((r) => {
        const page = toPage<unknown>(r.data, params, 'activity', 'entries', 'transactions');
        return { ...page, items: page.items.map((item) => toLedgerEntry(item)) };
      }),

  transactions: ({ id, ...params }: WalletTransactionParams & { id: string }) =>
    apiClient
      .get<unknown>(`/api/v1/wallets/${id}/transactions`, { params: withoutEmpty(params) })
      .then((r) => {
        const page = toPage<unknown>(r.data, params, 'transactions', 'entries');
        return { ...page, items: page.items.map((item) => toLedgerEntry(item)) };
      }),
};
