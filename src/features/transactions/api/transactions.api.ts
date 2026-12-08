import { apiClient } from '../../../lib/api-client';
import { toPage, type Page } from '../../../lib/pagination';
import { toTransactionView } from './transactions.normalize';
import type { TransactionFilters, TransactionListParams, TransactionView } from '../types/transaction.types';

/** Drops empty values so `search=""` or `type=all` never reach the API. */
function cleanParams<T extends object>(params: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(params).filter(([key, value]) => value !== undefined && value !== '' && !(key === 'type' && value === 'all')),
  ) as Partial<T>;
}

/** "paysplit-statement-20261208.csv" from `Content-Disposition`, with a dated fallback. */
function filenameFrom(disposition: unknown): string {
  const match = typeof disposition === 'string' ? /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(disposition) : null;
  if (match) return decodeURIComponent(match[1]);
  return `paysplit-statement-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}.csv`;
}

export const transactionsApi = {
  /** Body: `{ data, pagination: { total, page, limit, pages } }`. */
  list: (params: TransactionListParams = {}): Promise<Page<TransactionView>> =>
    apiClient
      .get<unknown>('/api/v1/transactions', { params: cleanParams(params) })
      .then((r) => {
        const page = toPage<unknown>(r.data, params, 'transactions');
        return { ...page, items: page.items.map(toTransactionView) };
      }),

  get: (id: string) =>
    apiClient.get<unknown>(`/api/v1/transactions/${encodeURIComponent(id)}`).then((r) => toTransactionView(r.data)),

  /** CSV statement, same filters as the list, up to 5,000 rows. Rate limited to 5 a minute. */
  exportCsv: (filters: TransactionFilters = {}) =>
    apiClient
      .get<Blob>('/api/v1/transactions/export', {
        params: cleanParams(filters),
        responseType: 'blob',
        timeout: 60 * 1000,
      })
      .then((r) => ({ blob: r.data, filename: filenameFrom(r.headers['content-disposition']) })),
};
