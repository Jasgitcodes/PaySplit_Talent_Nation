import { cn } from '../../../lib/utils';
import { useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../../components/ui/Button';
import { useDebouncedValue } from '../../../lib/use-debounced-value';
import { ConfirmDialog } from '../../destinations/components/ConfirmDialog';
import {
  CategoryPill,
  EmptyState,
  LoadingRows,
  SearchField,
  SegmentedControl,
  TableCard,
  TablePagination,
} from '../../destinations/components/controls';
import { EditSquareIcon, EyeIcon, PlusIcon, TrashIcon } from '../../destinations/components/icons';
import { SplitRuleFormModal, type RuleDestination } from '../../split-rules/components/SplitRuleFormModal';
import { useBeneficiaryPageQuery, useDeleteBeneficiaryMutation } from '../api/beneficiaries.queries';
import type { BeneficiaryView } from '../api/beneficiaries.normalize';
import { BeneficiaryFormModal } from './BeneficiaryFormModal';
import { formatNextSplit } from './format';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
] as const;

type StatusFilter = (typeof STATUS_OPTIONS)[number]['value'];

const PAGE_SIZE = 10;

export function BeneficiariesTab({ tabs }: { tabs: ReactNode }) {
  const navigate = useNavigate();
  const [status, setStatus] = useState<StatusFilter>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search.trim());
  const listQuery = useBeneficiaryPageQuery({ page, limit: PAGE_SIZE, status, search: debouncedSearch });
  const list = listQuery.data;

  const [isAdding, setIsAdding] = useState(false);
  const [editing, setEditing] = useState<BeneficiaryView | null>(null);
  const [deleting, setDeleting] = useState<BeneficiaryView | null>(null);
  const [ruleFor, setRuleFor] = useState<RuleDestination | null>(null);
  const deleteBeneficiary = useDeleteBeneficiaryMutation();

  const isFiltered = Boolean(debouncedSearch) || status !== 'all';
  const cell = 'px-4 py-5';

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {tabs}
        <Button className="h-11 px-5 text-[15px] font-medium" onClick={() => setIsAdding(true)}>
          <PlusIcon size={20} /> Add beneficiary
        </Button>
      </div>

      <div className="mt-6">
        <TableCard
          title="All Beneficiary"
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
                ariaLabel="Filter beneficiaries"
                value={status}
                onChange={(value) => {
                  setStatus(value);
                  setPage(1);
                }}
                options={STATUS_OPTIONS}
              />
            </>
          }
          footer={
            list && list.total > 0 ? (
              <TablePagination
                page={list.page}
                totalPages={list.totalPages}
                shown={list.items.length}
                total={list.total}
                noun="beneficiaries"
                onPageChange={setPage}
              />
            ) : null
          }
        >
          {!listQuery.isPending && listQuery.isError ? (
            <EmptyState title="We couldn't load your beneficiaries" description="Check your connection and try again." />
          ) : !listQuery.isPending && list?.items.length === 0 ? (
            <EmptyState
              title={isFiltered ? 'No beneficiaries match' : 'No beneficiaries yet'}
              description={isFiltered ? undefined : 'Save the people and accounts you pay so a split rule can pay them automatically.'}
              action={
                isFiltered ? undefined : (
                  <Button className="h-10 text-sm" onClick={() => setIsAdding(true)}>
                    Add beneficiary
                  </Button>
                )
              }
            />
          ) : (
            <>
            {/* Phones: stacked cards instead of an 860px-wide table. */}
            <ul className="divide-y divide-border-subtle sm:hidden" aria-busy={listQuery.isPending}>
              {listQuery.isPending
                ? Array.from({ length: 3 }, (_, i) => (
                    <li key={i} className="space-y-2 px-4 py-4" aria-hidden="true">
                      <span className="block h-4 w-1/2 animate-pulse rounded bg-surface-muted" />
                      <span className="block h-3 w-2/3 animate-pulse rounded bg-surface-muted" />
                    </li>
                  ))
                : list?.items.map((b) => (
                    <li key={b.id} className="flex items-center gap-3 px-4 py-4">
                      <Link to={`/app/destinations/beneficiaries/${b.id}`} className="min-w-0 flex-1 rounded-lg">
                        <span className="block truncate font-medium text-ink">{b.accountName}</span>
                        <span className="mt-0.5 block truncate text-sm text-ink-secondary">
                          {[b.bankName, b.maskedAccountNumber].filter(Boolean).join(' · ')}
                        </span>
                        <span className="mt-0.5 block text-xs text-ink-muted">
                          {b.status === 'paused' ? 'Paused' : `Next split: ${formatNextSplit(b.nextSplitAt)}`}
                        </span>
                      </Link>
                      <div className="flex shrink-0 items-center gap-1">
                        <IconButton label={`Edit ${b.accountName}`} onClick={() => setEditing(b)}>
                          <EditSquareIcon size={22} />
                        </IconButton>
                        <IconButton label={`Delete ${b.accountName}`} danger onClick={() => setDeleting(b)}>
                          <TrashIcon size={22} />
                        </IconButton>
                      </div>
                    </li>
                  ))}
            </ul>
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full min-w-[860px] text-left text-[15px]">
                <thead>
                  <tr className="text-sm text-ink-secondary">
                    <th scope="col" className={`${cell} font-normal`}>Recipient / Entity</th>
                    <th scope="col" className={`${cell} font-normal`}>Bank Name</th>
                    <th scope="col" className={`${cell} font-normal`}>Account Number</th>
                    <th scope="col" className={`${cell} font-normal`}>Category</th>
                    <th scope="col" className={`${cell} font-normal`}>Next split</th>
                    <th scope="col" className={`${cell} text-right font-normal`}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {listQuery.isPending ? (
                    <LoadingRows columns={6} />
                  ) : (
                    list?.items.map((b) => (
                      <tr key={b.id} className="border-t border-border-subtle text-ink hover:bg-surface-subtle">
                        <td className={cell}>
                          <Link to={`/app/destinations/beneficiaries/${b.id}`} className="hover:underline">
                            {b.accountName}
                          </Link>
                        </td>
                        <td className={cell}>{b.bankName ?? '—'}</td>
                        <td className={`${cell} tabular-nums`}>{b.maskedAccountNumber}</td>
                        <td className={cell}>{b.categoryName ? <CategoryPill>{b.categoryName}</CategoryPill> : '—'}</td>
                        <td className={`${cell} font-medium`}>
                          {b.status === 'paused' ? <span className="font-normal text-ink-muted">Paused</span> : formatNextSplit(b.nextSplitAt)}
                        </td>
                        <td className={cell}>
                          <div className="flex items-center justify-end gap-2">
                            <IconButton label={`View ${b.accountName}`} onClick={() => navigate(`/app/destinations/beneficiaries/${b.id}`)}>
                              <EyeIcon size={22} />
                            </IconButton>
                            <IconButton label={`Edit ${b.accountName}`} onClick={() => setEditing(b)}>
                              <EditSquareIcon size={22} />
                            </IconButton>
                            <IconButton label={`Delete ${b.accountName}`} danger onClick={() => setDeleting(b)}>
                              <TrashIcon size={22} />
                            </IconButton>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            </>
          )}
        </TableCard>
      </div>

      {isAdding && (
        <BeneficiaryFormModal
          onClose={() => setIsAdding(false)}
          onCreated={(created, { createRule }) => {
            setIsAdding(false);
            if (createRule) {
              setRuleFor({
                type: 'beneficiary',
                id: created.id,
                name: created.accountName ?? 'Beneficiary',
                detail: created.bankName,
              });
            }
          }}
        />
      )}
      {editing && <BeneficiaryFormModal beneficiary={editing} onClose={() => setEditing(null)} />}
      {ruleFor && <SplitRuleFormModal destination={ruleFor} onClose={() => setRuleFor(null)} />}
      {deleting && (
        <ConfirmDialog
          title={`Remove ${deleting.accountName}?`}
          description="Their split rule is deleted too. Past transfers stay in your transaction history."
          confirmLabel="Remove"
          destructive
          isLoading={deleteBeneficiary.isPending}
          error={deleteBeneficiary.error}
          onCancel={() => {
            setDeleting(null);
            deleteBeneficiary.reset();
          }}
          onConfirm={() => deleteBeneficiary.mutate(deleting.id, { onSuccess: () => setDeleting(null) })}
        />
      )}
    </>
  );
}

function IconButton({
  label,
  onClick,
  danger = false,
  children,
}: {
  label: string;
  onClick: () => void;
  danger?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn('flex h-10 w-10 items-center justify-center rounded-lg', danger ? 'text-danger hover:bg-danger-soft' : 'text-ink-label hover:bg-surface-muted')}
    >
      {children}
    </button>
  );
}
