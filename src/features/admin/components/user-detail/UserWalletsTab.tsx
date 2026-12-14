import { useState } from 'react';
import { formatKoboShort } from '../../../../lib/money';
import { useDebouncedValue } from '../../../../lib/use-debounced-value';
import { useAdminUserWalletActivityQuery, useAdminUserWalletsQuery } from '../../api/admin.queries';
import {
  AdminBadge,
  AdminEmptyState,
  AdminEyeIcon,
  AdminPagination,
  AdminRowCheckbox,
  AdminSearchInput,
  AdminSegmentedFilter,
  AdminTableSkeleton,
} from '../AdminUi';
import type { DirectionFilter } from '../../types/admin.types';
import { formatDateTime, formatShortDate } from '../../utils/admin-format';

const DIRECTION_OPTIONS: { label: string; value: DirectionFilter }[] = [
  { label: 'All', value: 'all' },
  { label: 'Money in', value: 'in' },
  { label: 'Money out', value: 'out' },
];

const WALLET_CARD_STYLES = [
  {
    bg: 'bg-emerald-50/70 border-emerald-100 dark:bg-emerald-950/20 dark:border-emerald-900/40',
    iconBg: 'bg-emerald-600 text-white',
    bar: 'bg-emerald-600',
  },
  {
    bg: 'bg-orange-50/70 border-orange-100 dark:bg-orange-950/20 dark:border-orange-900/40',
    iconBg: 'bg-orange-500 text-white',
    bar: 'bg-orange-500',
  },
  {
    bg: 'bg-violet-50/70 border-violet-100 dark:bg-violet-950/20 dark:border-violet-900/40',
    iconBg: 'bg-violet-600 text-white',
    bar: 'bg-violet-600',
  },
];

export function UserWalletsTab({ userId }: { userId: string }) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [direction, setDirection] = useState<DirectionFilter>('all');
  const debouncedSearch = useDebouncedValue(search.trim(), 250);

  const { data: wallets, isLoading: walletsLoading } = useAdminUserWalletsQuery(userId);
  const { data: activityPage, isLoading: activityLoading } = useAdminUserWalletActivityQuery(userId, {
    page,
    limit: 10,
    direction,
    search: debouncedSearch || undefined,
  });

  return (
    <div className="space-y-6">
      {walletsLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-44 animate-pulse rounded-2xl bg-surface-muted" />
          ))}
        </div>
      ) : !wallets?.length ? (
        <div className="rounded-2xl border border-border-subtle bg-surface">
          <AdminEmptyState message="This user has no wallets yet." />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {wallets.map((w) => {
            const palette = WALLET_CARD_STYLES[w.colorIndex % WALLET_CARD_STYLES.length];
            const pct = Math.max(0, Math.min(100, w.progressPercent));
            return (
              <div key={w.id} className={`rounded-2xl border p-5 ${palette.bg}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-semibold ${w.accentHex ? 'text-white' : palette.iconBg}`}
                      style={w.accentHex ? { backgroundColor: w.accentHex } : undefined}
                    >
                      {w.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-ink">{w.name}</h3>
                      <p className="text-xs text-ink-muted">{w.category}</p>
                    </div>
                  </div>
                  <p className="text-lg font-semibold text-ink">{formatKoboShort(w.balanceKobo)}</p>
                </div>

                <div className="mt-5 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-ink-muted">Target: {formatKoboShort(w.targetKobo)}</span>
                    <span className="font-semibold text-ink">{pct}%</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface/80 dark:bg-surface-muted">
                    <div
                      className={`h-full rounded-full transition-all ${w.accentHex ? '' : palette.bar}`}
                      style={{
                        width: `${pct}%`,
                        ...(w.accentHex ? { backgroundColor: w.accentHex } : {}),
                      }}
                    />
                  </div>
                </div>

                <p className="mt-4 border-t border-border-subtle/70 pt-3 text-center text-xs text-ink-muted">
                  Created: {formatShortDate(w.createdAt)}
                </p>
              </div>
            );
          })}
        </div>
      )}

      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
          <h2 className="text-base font-semibold text-ink">All Wallet Activity</h2>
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
              options={DIRECTION_OPTIONS}
              value={direction}
              onChange={(val) => {
                setDirection(val);
                setPage(1);
              }}
            />
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-border-subtle bg-surface">
          {activityLoading ? (
            <AdminTableSkeleton rows={5} cols={8} />
          ) : !activityPage?.items.length ? (
            <AdminEmptyState message="No wallet activity found." />
          ) : (
            <table className="w-full text-left text-sm">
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
                  <th className="py-3 pl-3 pr-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {activityPage.items.map((item) => (
                  <tr key={item.reference} className="hover:bg-surface-subtle/60">
                    <td className="py-3.5 pl-4 pr-2">
                      <AdminRowCheckbox label={`Select ${item.reference}`} />
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 font-mono text-xs text-ink-secondary">
                      {item.reference}
                    </td>
                    <td className="px-3 py-3.5 font-medium text-ink">{item.destination}</td>
                    <td className="px-3 py-3.5">
                      <span className="inline-flex rounded-lg border border-border-subtle bg-surface-subtle px-2.5 py-0.5 text-xs text-ink-secondary">
                        {item.category}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-xs text-ink-secondary">
                      {formatDateTime(item.date)}
                    </td>
                    <td className="px-3 py-3.5">
                      <AdminBadge status={item.status}>{item.status}</AdminBadge>
                    </td>
                    <td
                      className={`whitespace-nowrap px-3 py-3.5 text-right font-medium ${
                        item.direction === 'in' ? 'text-success' : 'text-brand'
                      }`}
                    >
                      {item.direction === 'out' ? '-' : ''}
                      {formatKoboShort(item.amountKobo)}
                    </td>
                    <td className="py-3.5 pl-3 pr-4 text-right">
                      <button
                        type="button"
                        disabled
                        title="Not available in the admin yet"
                        aria-label={`View ${item.reference}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted opacity-40 cursor-not-allowed"
                      >
                        <AdminEyeIcon />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {activityPage && (
          <AdminPagination
            page={activityPage.page}
            totalPages={activityPage.totalPages}
            total={activityPage.total}
            shownCount={activityPage.items.length}
            onPageChange={setPage}
          />
        )}
      </div>
    </div>
  );
}
