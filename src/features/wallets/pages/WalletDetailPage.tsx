import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AppShell } from '../../../components/layout/AppShell';
import { Button } from '../../../components/ui/Button';
import { isApiError } from '../../../lib/api-error';
import { formatKoboShort } from '../../../lib/money';
import { useDebouncedValue } from '../../../lib/use-debounced-value';
import { ConfirmDialog } from '../../destinations/components/ConfirmDialog';
import {
  EmptyState,
  PageHeader,
  Panel,
  SearchField,
  SegmentedControl,
  Spinner,
  TableCard,
  TablePagination,
} from '../../destinations/components/controls';
import { LinkedRuleCard, StatCard } from '../../destinations/components/DetailBlocks';
import { GoalProgressBar } from '../../destinations/components/GoalProgressBar';
import { ArrowLeftIcon, MoveMoneyIcon, PencilIcon } from '../../destinations/components/icons';
import { LedgerTable } from '../../destinations/components/LedgerTable';
import { SplitRuleFormModal } from '../../split-rules/components/SplitRuleFormModal';
import { useDeleteWalletMutation, useWalletQuery, useWalletTransactionsQuery } from '../api/wallets.queries';
import type { WalletTransactionFilter } from '../types/wallet.types';
import { MoveFundsModal } from '../components/MoveFundsModal';
import { WalletFormModal } from '../components/WalletFormModal';

const FILTER_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'allocated', label: 'Allocated' },
  { value: 'moved', label: 'Moved' },
] as const;

const PAGE_SIZE = 10;

type OpenModal = 'edit' | 'move' | 'rule' | 'delete' | null;

export function WalletDetailPage() {
  const { walletId = '' } = useParams();
  const navigate = useNavigate();
  const walletQuery = useWalletQuery(walletId);
  const wallet = walletQuery.data;
  const deleteWallet = useDeleteWalletMutation();
  const [openModal, setOpenModal] = useState<OpenModal>(null);

  const [filter, setFilter] = useState<WalletTransactionFilter>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search.trim());
  const historyQuery = useWalletTransactionsQuery(walletId, { page, limit: PAGE_SIZE, filter, search: debouncedSearch });
  const history = historyQuery.data;

  const showHistory = (next: WalletTransactionFilter) => {
    setFilter(next);
    setPage(1);
    document.getElementById('wallet-history')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const crumbs = [
    { label: 'Dashboard', to: '/app' },
    { label: 'Destinations', to: '/app/destinations' },
    { label: wallet?.name ?? 'Wallet' },
  ];

  if (walletQuery.isPending) {
    return (
      <AppShell>
        <PageHeader title="Destinations" crumbs={crumbs} />
        <Panel><Spinner /></Panel>
      </AppShell>
    );
  }

  if (walletQuery.isError || !wallet) {
    const notFound = isApiError(walletQuery.error, 404);
    return (
      <AppShell>
        <PageHeader title="Destinations" crumbs={crumbs} />
        <Panel>
          <EmptyState
            title={notFound ? 'Wallet not found' : "We couldn't load this wallet"}
            description={notFound ? 'It may have been deleted.' : 'Check your connection and try again.'}
            action={
              <Link to="/app/destinations">
                <Button variant="secondary" className="h-10 text-sm">Back to Destinations</Button>
              </Link>
            }
          />
        </Panel>
      </AppShell>
    );
  }

  const walletNotEmpty = isApiError(deleteWallet.error) && deleteWallet.error.code === 'WALLET_NOT_EMPTY';

  return (
    <AppShell>
      <PageHeader title="Destinations" crumbs={crumbs} />
      <Panel>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <Link to="/app/destinations" aria-label="Back to Destinations" className="rounded-lg p-1.5 text-ink hover:bg-surface-muted">
              <ArrowLeftIcon size={24} />
            </Link>
            <h2 className="truncate text-2xl font-medium text-ink">{wallet.name}</h2>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" className="h-11 px-4 text-[15px] font-medium text-ink" onClick={() => setOpenModal('edit')}>
              <PencilIcon size={20} /> Edit Wallet
            </Button>
            <Button className="h-11 px-5 text-[15px] font-medium" onClick={() => setOpenModal('move')}>
              <MoveMoneyIcon size={20} /> Move
            </Button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Available Balance"
            value={formatKoboShort(wallet.balance)}
            caption="Available in wallet"
            onClick={() => setOpenModal('move')}
          />
          <StatCard
            label="Total Allocated"
            value={wallet.totalAllocated !== undefined ? formatKoboShort(wallet.totalAllocated) : '—'}
            caption="Cumulative salary split"
            onClick={() => showHistory('allocated')}
          />
          <StatCard
            label="Total Moved back"
            value={wallet.totalMovedBack !== undefined ? formatKoboShort(wallet.totalMovedBack) : '—'}
            caption="Transferred to main salary"
            onClick={() => showHistory('moved')}
          />
          <StatCard label="Goal Progress Target">
            <div className="mt-auto pt-6">
              {wallet.targetAmount !== null && wallet.progressPercent !== null ? (
                <GoalProgressBar percent={wallet.progressPercent} targetAmount={wallet.targetAmount} />
              ) : (
                <div>
                  <p className="text-[15px] text-ink-secondary">No target set.</p>
                  <button type="button" onClick={() => setOpenModal('edit')} className="mt-1 text-sm font-medium text-brand hover:underline">
                    Add a target
                  </button>
                </div>
              )}
            </div>
          </StatCard>
        </div>

        <h3 className="mb-4 mt-8 px-1 text-xl text-ink">Linked Rule</h3>
        <LinkedRuleCard
          rule={wallet.linkedRule}
          onReconfigure={() => setOpenModal('rule')}
          onCreate={() => setOpenModal('rule')}
        />

        <div id="wallet-history" className="mt-6 scroll-mt-24">
          <TableCard
            title="Wallet Transaction History"
            actions={
              <>
                <SearchField
                  value={search}
                  onChange={(value) => {
                    setSearch(value);
                    setPage(1);
                  }}
                />
                <SegmentedControl
                  ariaLabel="Filter wallet transactions"
                  value={filter}
                  onChange={(value) => {
                    setFilter(value);
                    setPage(1);
                  }}
                  options={FILTER_OPTIONS}
                />
              </>
            }
            footer={
              history && history.total > 0 ? (
                <TablePagination
                  page={history.page}
                  totalPages={history.totalPages}
                  shown={history.items.length}
                  total={history.total}
                  onPageChange={setPage}
                />
              ) : null
            }
          >
            <LedgerTable
              entries={history?.items ?? []}
              isLoading={historyQuery.isPending}
              error={historyQuery.error}
              emptyTitle={debouncedSearch || filter !== 'all' ? 'No transactions match' : 'No transactions yet'}
              emptyDescription={
                debouncedSearch || filter !== 'all' ? undefined : 'Money split into this wallet and moves back to salary show here.'
              }
            />
          </TableCard>
        </div>
      </Panel>

      {openModal === 'edit' && (
        <WalletFormModal wallet={wallet} onClose={() => setOpenModal(null)} onRequestDelete={() => setOpenModal('delete')} />
      )}
      {openModal === 'move' && <MoveFundsModal wallet={wallet} onClose={() => setOpenModal(null)} />}
      {openModal === 'rule' && (
        <SplitRuleFormModal
          destination={{ type: 'wallet', id: wallet.id, name: wallet.name, detail: `Bal: ${formatKoboShort(wallet.balance)}` }}
          rule={wallet.linkedRule}
          onClose={() => setOpenModal(null)}
        />
      )}
      {openModal === 'delete' && (
        <ConfirmDialog
          title={`Delete ${wallet.name}?`}
          description={
            walletNotEmpty
              ? 'Move the money in this wallet back to your salary account first. Only empty wallets can be deleted.'
              : 'Its split rule is deleted too. This cannot be undone.'
          }
          confirmLabel="Delete wallet"
          destructive
          isLoading={deleteWallet.isPending}
          error={walletNotEmpty ? undefined : deleteWallet.error}
          onCancel={() => {
            setOpenModal(null);
            deleteWallet.reset();
          }}
          onConfirm={() =>
            deleteWallet.mutate(wallet.id, { onSuccess: () => navigate('/app/destinations', { replace: true }) })
          }
        />
      )}
    </AppShell>
  );
}
