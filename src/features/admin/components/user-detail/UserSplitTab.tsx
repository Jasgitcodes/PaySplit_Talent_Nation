import { useState } from 'react';
import { formatKoboShort } from '../../../../lib/money';
import { useDebouncedValue } from '../../../../lib/use-debounced-value';
import { useAdminUserSplitRulesQuery } from '../../api/admin.queries';
import {
  AdminEmptyState,
  AdminPagination,
  AdminRowCheckbox,
  AdminSearchInput,
  AdminSegmentedFilter,
  AdminTableSkeleton,
} from '../AdminUi';
import type { RuleStatusFilter } from '../../types/admin.types';
import { formatDateTime } from '../../utils/admin-format';

const STATUS_OPTIONS: { label: string; value: RuleStatusFilter }[] = [
  { label: 'All', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Paused', value: 'paused' },
];

export function UserSplitTab({ userId }: { userId: string }) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<RuleStatusFilter>('all');
  const debouncedSearch = useDebouncedValue(search.trim(), 250);

  const { data: rulesPage, isLoading } = useAdminUserSplitRulesQuery(userId, {
    page,
    limit: 10,
    status,
    search: debouncedSearch || undefined,
  });

  return (
    <div>
      <div className="flex flex-col gap-3 pb-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <h2 className="text-base font-semibold text-ink">All Split Rules</h2>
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
          <AdminTableSkeleton rows={4} cols={6} />
        ) : !rulesPage?.items.length ? (
          <AdminEmptyState message="No split rules found for this user." />
        ) : (
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-xs font-medium text-ink-muted">
                <th className="w-10 py-3 pl-4 pr-2">
                  <span className="sr-only">Select</span>
                </th>
                <th className="px-3 py-3">Rule Name</th>
                <th className="px-3 py-3">Destination</th>
                <th className="px-3 py-3">Method</th>
                <th className="px-3 py-3">Date Created</th>
                <th className="py-3 pl-3 pr-5 text-right">Allocated This Month</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {rulesPage.items.map((rule) => (
                <tr key={rule.id} className="hover:bg-surface-subtle/60">
                  <td className="py-3.5 pl-4 pr-2">
                    <AdminRowCheckbox label={`Select ${rule.name}`} />
                  </td>
                  <td className="px-3 py-3.5 font-medium text-ink">{rule.name}</td>
                  <td className="px-3 py-3.5 text-ink-secondary">{rule.destination}</td>
                  <td className="px-3 py-3.5 font-medium text-ink">
                    {rule.methodType === 'fixed'
                      ? formatKoboShort(Number(rule.methodDisplay) || 0)
                      : rule.methodDisplay}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5 text-xs text-ink-secondary">
                    {formatDateTime(rule.createdAt)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right font-semibold text-ink">
                    {formatKoboShort(rule.allocatedThisMonthKobo)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {rulesPage && (
        <AdminPagination
          page={rulesPage.page}
          totalPages={rulesPage.totalPages}
          total={rulesPage.total}
          shownCount={rulesPage.items.length}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
