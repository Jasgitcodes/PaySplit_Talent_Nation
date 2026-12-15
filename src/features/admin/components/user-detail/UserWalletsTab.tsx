import { useState } from 'react';
import { formatKoboShort } from '../../../../lib/money';
import { useDebouncedValue } from '../../../../lib/use-debounced-value';
import { useAdminUserWalletActivityQuery, useAdminUserWalletsQuery } from '../../api/admin.queries';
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
import type { DirectionFilter } from '../../types/admin.types';
import { formatDateTime, formatShortDate } from '../../utils/admin-format';

const DIRECTION_OPTIONS: { label: string; value: DirectionFilter }[] = [
  { label: 'All', value: 'all' },
  { label: 'Money in', value: 'in' },
  { label: 'Money out', value: 'out' },
];

const WALLET_CARD_STYLES = [
  {
    bg: 'bg-[linear-gradient(180deg,#E6F8EC_0%,#F4FCF7_55%,#FFFFFF_100%)] dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.16)_0%,rgba(16,185,129,0.04)_100%)]',
    iconBg: 'bg-emerald-600 text-white',
  },
  {
    bg: 'bg-[linear-gradient(180deg,#FFEDE5_0%,#FFF7F3_55%,#FFFFFF_100%)] dark:bg-[linear-gradient(180deg,rgba(249,115,22,0.16)_0%,rgba(249,115,22,0.04)_100%)]',
    iconBg: 'bg-orange-500 text-white',
  },
  {
    bg: 'bg-[linear-gradient(180deg,#F2EAFF_0%,#F9F5FF_55%,#FFFFFF_100%)] dark:bg-[linear-gradient(180deg,rgba(139,92,246,0.16)_0%,rgba(139,92,246,0.04)_100%)]',
    iconBg: 'bg-violet-600 text-white',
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
              <div key={w.id} className={`rounded-2xl border border-border-subtle/50 p-5 ${palette.bg}`}>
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
                  <div className="relative h-3.5 w-full rounded-full bg-surface-muted/90">
                    <div
                      className="relative h-full rounded-full bg-[repeating-linear-gradient(-45deg,#18181b,#18181b_5px,#27272a_5px,#27272a_10px)] transition-all dark:bg-[repeating-linear-gradient(-45deg,#e4e4e7,#e4e4e7_5px,#d4d4d8_5px,#d4d4d8_10px)]"
                      style={{ width: `${pct}%` }}
                    >
                      {pct > 0 && (
                        <span
                          aria-hidden="true"
                          className="absolute right-0 top-1/2 h-5 w-5 -translate-y-1/2 translate-x-1/2 rounded-full border border-border bg-[radial-gradient(circle_at_35%_35%,#ffffff,#d4d4d8)] shadow-sm"
                        />
                      )}
                    </div>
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
        <div className="flex flex-col gap-3 pb-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <h2 className="text-base font-semibold text-ink">All Wallet Activity</h2>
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
            <table className="w-full min-w-[680px] text-left text-sm">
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
                    <td className="px-3 py-3.5 font-medium text-ink">
                      <div className="flex items-center gap-2.5">
                        <AdminActivityIcon direction={item.direction} destination={item.destination} />
                        <span>{item.destination}</span>
                      </div>
                    </td>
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
                        <AdminChevronRightIcon />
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
