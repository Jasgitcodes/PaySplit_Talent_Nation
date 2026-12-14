import { useState } from 'react';
import { useDebouncedValue } from '../../../../lib/use-debounced-value';
import { useAdminUserBeneficiariesQuery } from '../../api/admin.queries';
import {
  AdminEmptyState,
  AdminEyeIcon,
  AdminPagination,
  AdminRowCheckbox,
  AdminSearchInput,
  AdminSegmentedFilter,
  AdminTableSkeleton,
} from '../AdminUi';
import type { RuleStatusFilter } from '../../types/admin.types';

const STATUS_OPTIONS: { label: string; value: RuleStatusFilter }[] = [
  { label: 'All', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Paused', value: 'paused' },
];

export function UserBeneficiariesTab({ userId }: { userId: string }) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<RuleStatusFilter>('all');
  const debouncedSearch = useDebouncedValue(search.trim(), 250);

  const { data: benPage, isLoading } = useAdminUserBeneficiariesQuery(userId, {
    page,
    limit: 10,
    status,
    search: debouncedSearch || undefined,
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
        <h2 className="text-base font-semibold text-ink">All Beneficiary</h2>
        <div className="flex flex-wrap items-center gap-3">
          <AdminSearchInput
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search"
            className="w-52 sm:w-64"
          />
          <AdminSegmentedFilter
            options={STATUS_OPTIONS}
            value={status}
            onChange={(val) => {
              setStatus(val);
              setPage(1);
            }}
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border-subtle bg-surface">
        {isLoading ? (
          <AdminTableSkeleton rows={4} cols={7} />
        ) : !benPage?.items.length ? (
          <AdminEmptyState message="No beneficiaries found for this user." />
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-xs font-medium text-ink-muted">
                <th className="w-10 py-3 pl-4 pr-2">
                  <span className="sr-only">Select</span>
                </th>
                <th className="px-3 py-3">Recipient / Entity</th>
                <th className="px-3 py-3">Bank Name</th>
                <th className="px-3 py-3">Account Number</th>
                <th className="px-3 py-3">Category</th>
                <th className="px-3 py-3">Next split</th>
                <th className="py-3 pl-3 pr-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {benPage.items.map((b) => (
                <tr key={b.id} className="hover:bg-surface-subtle/60">
                  <td className="py-3.5 pl-4 pr-2">
                    <AdminRowCheckbox label={`Select ${b.name}`} />
                  </td>
                  <td className="px-3 py-3.5 font-medium text-ink">{b.name}</td>
                  <td className="px-3 py-3.5 text-ink-secondary">{b.bankName}</td>
                  <td className="px-3 py-3.5 font-mono text-xs text-ink-secondary">{b.accountNumber}</td>
                  <td className="px-3 py-3.5">
                    <span className="inline-flex rounded-lg border border-border-subtle bg-surface-subtle px-2.5 py-0.5 text-xs text-ink-secondary">
                      {b.category}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5 font-medium text-ink">
                    {b.nextSplit || '—'}
                  </td>
                  <td className="py-3.5 pl-3 pr-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        disabled
                        title="Not available in the admin yet"
                        aria-label={`View ${b.name}`}
                        className="inline-flex h-8 w-8 cursor-not-allowed items-center justify-center rounded-lg text-ink-muted opacity-40"
                      >
                        <AdminEyeIcon />
                      </button>
                      <button
                        type="button"
                        disabled
                        title="Not available in the admin yet"
                        aria-label={`Delete ${b.name}`}
                        className="inline-flex h-8 w-8 cursor-not-allowed items-center justify-center rounded-lg text-ink-muted opacity-40"
                      >
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M3 6h18" />
                          <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                          <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {benPage && (
        <AdminPagination
          page={benPage.page}
          totalPages={benPage.totalPages}
          total={benPage.total}
          shownCount={benPage.items.length}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
