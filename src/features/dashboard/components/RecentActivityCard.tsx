import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDebouncedValue } from '../../../lib/use-debounced-value';
import { SearchField, SegmentedControl } from '../../destinations/components/controls';
import { ChevronRightIcon } from '../../destinations/components/icons';
import { useTransactionsQuery } from '../../transactions/api/transactions.queries';
import { TransactionDetailsDrawer } from '../../transactions/components/TransactionDetailsDrawer';
import { TransactionsTable } from '../../transactions/components/TransactionsTable';
import type { TransactionTypeFilter, TransactionView } from '../../transactions/types/transaction.types';

const RECENT_LIMIT = 5;

const TABS: ReadonlyArray<{ value: TransactionTypeFilter; label: string }> = [
  { value: 'all', label: 'All Transactions' },
  { value: 'wallet', label: 'Wallets' },
  { value: 'beneficiary', label: 'Beneficiaries' },
];

/** "Recent Activity & Splits": GET /transactions?limit=5 with the same tabs and search as the ledger. */
export function RecentActivityCard() {
  const [type, setType] = useState<TransactionTypeFilter>('all');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim());
  const [openTx, setOpenTx] = useState<TransactionView | null>(null);

  const query = useTransactionsQuery({ type, search: debouncedSearch || undefined, page: 1, limit: RECENT_LIMIT });
  const items = query.data?.items ?? [];
  const ledgerLink = type === 'all' ? '/app/transactions' : `/app/transactions?type=${type}`;

  return (
    <section className="rounded-3xl border border-border-subtle bg-surface-subtle p-2 sm:p-3">
      <div className="flex flex-wrap items-center justify-between gap-3 px-3 py-2">
        <h2 className="whitespace-nowrap text-lg text-ink sm:text-xl">Recent Activity &amp; Splits</h2>
        <div className="flex w-full min-w-0 max-w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          <SearchField value={search} onChange={setSearch} />
          <SegmentedControl ariaLabel="Activity type" value={type} onChange={setType} options={TABS} className="max-w-full overflow-x-auto" />
        </div>
      </div>

      <div className="mt-2 overflow-hidden rounded-2xl border border-border-subtle bg-surface">
        <TransactionsTable
          variant="compact"
          transactions={items}
          isLoading={query.isLoading}
          isError={query.isError}
          onRetry={() => query.refetch()}
          onOpen={setOpenTx}
          loadingRows={3}
          emptyTitle={debouncedSearch ? 'No matching activity' : 'No activity yet'}
          emptyDescription={debouncedSearch ? 'Try a different search.' : 'Activities will be displayed here.'}
        />
      </div>

      {query.data && query.data.total > 0 && (
        <div className="flex flex-col gap-2 px-3 pb-1 pt-4 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p className="text-ink-muted">
            Showing {items.length} of {query.data.total.toLocaleString()} activity entries
          </p>
          <Link to={ledgerLink} className="inline-flex items-center gap-1 font-medium text-brand hover:underline">
            View Full Ledger <ChevronRightIcon size={16} />
          </Link>
        </div>
      )}

      {openTx && <TransactionDetailsDrawer transaction={openTx} onClose={() => setOpenTx(null)} />}
    </section>
  );
}
