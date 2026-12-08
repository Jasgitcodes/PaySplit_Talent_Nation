import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import { transactionsApi } from './transactions.api';
import type { TransactionFilters, TransactionListParams } from '../types/transaction.types';

export const transactionKeys = {
  all: ['transactions'] as const,
  list: (params: TransactionListParams) => [...transactionKeys.all, 'list', params] as const,
  detail: (id: string) => [...transactionKeys.all, 'detail', id] as const,
};

export function useTransactionsQuery(params: TransactionListParams) {
  return useQuery({
    queryKey: transactionKeys.list(params),
    queryFn: () => transactionsApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useTransactionQuery(id: string | null) {
  return useQuery({
    queryKey: transactionKeys.detail(id ?? ''),
    queryFn: () => transactionsApi.get(id ?? ''),
    enabled: Boolean(id),
  });
}

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Give the browser a moment to start the download before revoking.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** "Export Statement CSV": downloads the statement for the given filters. */
export function useExportTransactionsMutation() {
  return useMutation({
    mutationFn: (filters: TransactionFilters) => transactionsApi.exportCsv(filters),
    onSuccess: ({ blob, filename }) => saveBlob(blob, filename),
    meta: { successMessage: 'Statement downloaded' },
  });
}
