import { useState } from 'react';
import { formatKoboShort } from '../../../../lib/money';
import { useDebouncedValue } from '../../../../lib/use-debounced-value';
import {
  useAdminUserTransactionDetailQuery,
  useAdminUserTransactionsQuery,
} from '../../api/admin.queries';
import {
  AdminActivityIcon,
  AdminBadge,
  AdminChevronRightIcon,
  AdminEmptyState,
  AdminPagination,
  AdminRowCheckbox,
  AdminSearchInput,
  AdminSegmentedFilter,
  AdminTableSkeleton,
} from '../AdminUi';
import { ReceiptModal } from '../ReceiptModal';
import type { TransactionTypeFilter } from '../../types/admin.types';
import { formatDateTime } from '../../utils/admin-format';

const TYPE_OPTIONS: { label: string; value: TransactionTypeFilter }[] = [
  { label: 'All', value: 'all' },
  { label: 'Wallet', value: 'wallet' },
  { label: 'Beneficiary', value: 'beneficiary' },
];

export function UserTransactionsTab({ userId }: { userId: string }) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [type, setType] = useState<TransactionTypeFilter>('all');
  const [selectedRef, setSelectedRef] = useState<string | null>(null);
  const debouncedSearch = useDebouncedValue(search.trim(), 250);

  const { data: txPage, isLoading } = useAdminUserTransactionsQuery(userId, {
    page,
    limit: 10,
    type,
    search: debouncedSearch || undefined,
  });

  const { data: txDetail, isLoading: detailLoading } = useAdminUserTransactionDetailQuery(
    userId,
    selectedRef,
  );

  return (
    <>
      <div>
        <div className="flex flex-col gap-3 pb-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <h2 className="text-base font-semibold text-ink">Financial Activity</h2>
          <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <AdminSearchInput
              value={search}
              onChange={(val) => {
                setSearch(val);
                setPage(1);
              }}
              placeholder="Search"
              className="w-full sm:w-64"
            />
            <AdminSegmentedFilter
              options={TYPE_OPTIONS}
              value={type}
              onChange={(val) => {
                setType(val);
                setPage(1);
              }}
            />
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-border-subtle bg-surface">
          {isLoading ? (
            <AdminTableSkeleton rows={6} cols={8} />
          ) : !txPage?.items.length ? (
            <AdminEmptyState message="No transactions found for this user." />
          ) : (
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-border-subtle text-xs font-medium text-ink-muted">
                  <th className="w-10 py-3 pl-4 pr-2">
                    <span className="sr-only">Select</span>
                  </th>
                  <th className="px-3 py-3">Reference</th>
                  <th className="px-3 py-3">Destination</th>
                  <th className="px-3 py-3">Category</th>
                  <th className="px-3 py-3">Date</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3 text-right">Amount</th>
                  <th className="py-3 pl-3 pr-4 text-right">
                    <span className="sr-only">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {txPage.items.map((tx) => (
                  <tr
                    key={tx.reference}
                    onClick={() => setSelectedRef(tx.reference)}
                    className="cursor-pointer hover:bg-surface-subtle/70"
                  >
                    <td className="py-3.5 pl-4 pr-2">
                      <AdminRowCheckbox label={`Select ${tx.reference}`} />
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 font-mono text-xs text-ink-secondary">
                      {tx.reference}
                    </td>
                    <td className="px-3 py-3.5 font-medium text-ink">
                      <div className="flex items-center gap-2.5">
                        <AdminActivityIcon direction={tx.direction} destination={tx.destination} />
                        <span>{tx.destination}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3.5">
                      <span className="inline-flex rounded-lg border border-border-subtle bg-surface-subtle px-2.5 py-0.5 text-xs text-ink-secondary">
                        {tx.category}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-xs text-ink-secondary">
                      {formatDateTime(tx.date)}
                    </td>
                    <td className="px-3 py-3.5">
                      <AdminBadge status={tx.status}>{tx.status}</AdminBadge>
                    </td>
                    <td
                      className={`whitespace-nowrap px-3 py-3.5 text-right font-medium ${
                        tx.direction === 'in' ? 'text-success' : 'text-brand'
                      }`}
                    >
                      {tx.direction === 'out' ? '-' : ''}
                      {formatKoboShort(tx.amountKobo)}
                    </td>
                    <td className="py-3.5 pl-3 pr-4 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedRef(tx.reference);
                        }}
                        aria-label={`View ${tx.reference}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink"
                      >
                        <AdminChevronRightIcon />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {txPage && (
          <AdminPagination
            page={txPage.page}
            totalPages={txPage.totalPages}
            total={txPage.total}
            shownCount={txPage.items.length}
            onPageChange={setPage}
          />
        )}
      </div>

      <ReceiptModal
        open={Boolean(selectedRef)}
        isLoading={detailLoading}
        onClose={() => setSelectedRef(null)}
        data={
          txDetail
            ? {
                title: 'Transaction Receipt',
                reference: txDetail.reference,
                providerReference: txDetail.providerReference,
                status: txDetail.status,
                amountKobo: txDetail.amountKobo,
                direction: txDetail.direction,
                date: txDetail.date,
                counterpartyLabel: 'Destination',
                counterpartyValue: txDetail.destination,
                category: txDetail.category,
                narration: txDetail.narration,
              }
            : null
        }
      />
    </>
  );
}
