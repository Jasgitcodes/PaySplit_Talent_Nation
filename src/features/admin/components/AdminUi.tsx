import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Eye, RefreshCw, Search } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { statusToTone, type BadgeTone } from '../utils/admin-format';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export function AdminBreadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm">
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={item.label} className="inline-flex items-center gap-1.5">
            {idx > 0 && <span className="text-ink-faint">/</span>}
            {item.to && !isLast ? (
              <Link to={item.to} className="font-medium text-brand hover:underline">
                {item.label}
              </Link>
            ) : (
              <span className={isLast ? 'text-ink-muted' : 'font-medium text-ink'}>{item.label}</span>
            )}
          </span>
        );
      })}
    </nav>
  );
}

interface AdminStatCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  actionLabel?: string;
  to?: string;
  onClick?: () => void;
  isLoading?: boolean;
}

export function AdminStatCard({
  label,
  value,
  subtitle,
  actionLabel,
  to,
  onClick,
  isLoading,
}: AdminStatCardProps) {
  const inner = (
    <div className="flex h-full min-h-[116px] flex-col justify-between rounded-[20px] border border-border-subtle/60 bg-[linear-gradient(180deg,#EAF6FF_0%,rgba(234,246,255,0.55)_60%,rgba(234,246,255,0)_100%)] p-5 transition-colors hover:border-brand/40 dark:bg-[linear-gradient(180deg,rgba(38,164,255,0.16)_0%,rgba(38,164,255,0.06)_60%,transparent_100%)]">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-ink-secondary">{label}</span>
        <ChevronRight className="h-4 w-4 text-ink-muted" aria-hidden="true" />
      </div>

      <div className="mt-4">
        {isLoading ? (
          <div className="h-8 w-24 animate-pulse rounded-lg bg-surface-muted" />
        ) : (
          <p className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{value}</p>
        )}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-ink-muted">{subtitle ?? ''}</span>
          {actionLabel && <span className="font-medium text-brand underline">{actionLabel}</span>}
        </div>
      </div>
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-brand">
        {inner}
      </Link>
    );
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className="block w-full rounded-2xl text-left">
        {inner}
      </button>
    );
  }
  return inner;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger-strong',
  brand: 'bg-brand-soft text-brand-active',
  neutral: 'bg-surface-muted text-ink-secondary',
};

export function AdminBadge({
  children,
  tone,
  status,
  className,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  status?: string;
  className?: string;
}) {
  const resolvedTone = tone ?? (status ? statusToTone(status) : 'neutral');
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize',
        TONE_CLASSES[resolvedTone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function AdminSearchInput({
  value,
  onChange,
  placeholder = 'Search',
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={cn('relative', className)}>
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-9 w-full rounded-xl border border-border-subtle bg-surface-subtle pl-9 pr-3 text-sm text-ink placeholder:text-ink-faint focus:border-brand focus:bg-surface focus:outline-none"
      />
    </div>
  );
}

export function AdminSegmentedFilter<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { label: string; value: T }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="inline-flex max-w-full overflow-x-auto rounded-xl border border-border-subtle bg-surface-subtle p-1">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={cn(
              'shrink-0 whitespace-nowrap rounded-lg px-3 py-1 text-xs font-medium transition-colors',
              active
                ? 'bg-surface text-ink shadow-xs'
                : 'text-ink-muted hover:text-ink',
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

type PageToken = number | 'ellipsis-left' | 'ellipsis-right';

function getPaginationTokens(page: number, totalPages: number): PageToken[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  if (page <= 3) {
    return [1, 2, 3, 4, 5, 'ellipsis-right', totalPages];
  }
  if (page >= totalPages - 2) {
    return [
      1,
      'ellipsis-left',
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }
  return [1, 'ellipsis-left', page - 1, page, page + 1, 'ellipsis-right', totalPages];
}

export function AdminPagination({
  page,
  totalPages,
  total,
  shownCount,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  total: number;
  shownCount: number;
  onPageChange: (page: number) => void;
}) {
  const tokens = getPaginationTokens(page, totalPages);

  return (
    <div className="flex flex-col items-center justify-between gap-3 px-1 pt-4 text-xs text-ink-muted sm:flex-row">
      <span>
        Showing {shownCount} of {total.toLocaleString()} activity entries
      </span>

      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            aria-label="Previous page"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-border-subtle bg-surface text-ink disabled:opacity-40"
          >
            ‹
          </button>
          {tokens.map((token) =>
            typeof token === 'number' ? (
              <button
                key={token}
                type="button"
                onClick={() => onPageChange(token)}
                aria-current={token === page ? 'page' : undefined}
                className={cn(
                  'flex h-8 min-w-8 items-center justify-center rounded-full px-2 text-xs font-medium transition-colors',
                  token === page
                    ? 'bg-ink text-surface'
                    : 'border border-border-subtle bg-surface text-ink hover:bg-surface-subtle',
                )}
              >
                {token}
              </button>
            ) : (
              <span
                key={token}
                aria-hidden="true"
                className="flex h-8 w-6 items-center justify-center text-ink-muted"
              >
                …
              </span>
            ),
          )}
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            aria-label="Next page"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-border-subtle bg-surface text-ink disabled:opacity-40"
          >
            ›
          </button>
        </div>
      )}
    </div>
  );
}

export function AdminTableSkeleton({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="space-y-3 p-5">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {Array.from({ length: cols }).map((__, c) => (
            <div key={c} className="h-5 animate-pulse rounded bg-surface-muted" />
          ))}
        </div>
      ))}
    </div>
  );
}

export function AdminEmptyState({ message }: { message: string }) {
  return (
    <div className="px-5 py-10 text-center text-sm text-ink-muted">
      {message}
    </div>
  );
}

export function AdminEyeIcon() {
  return <Eye className="h-4 w-4" aria-hidden="true" />;
}

export function AdminRowCheckbox({ label }: { label: string }) {
  return (
    <input
      type="checkbox"
      aria-label={label}
      onClick={(e) => e.stopPropagation()}
      className="h-4 w-4 rounded border-border text-brand focus:ring-brand"
    />
  );
}

export function AdminChevronRightIcon() {
  return <ChevronRight className="h-4 w-4" aria-hidden="true" />;
}

export function AdminActivityIcon({
  direction,
  destination,
}: {
  direction: 'in' | 'out';
  destination: string;
}) {
  const isWallet = destination.toLowerCase().includes('wallet');
  const toneClass =
    direction === 'in'
      ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400'
      : isWallet
        ? 'bg-sky-50 text-sky-600 dark:bg-sky-950/40 dark:text-sky-400'
        : 'bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-400';

  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
        toneClass,
      )}
    >
      <RefreshCw className="h-3.5 w-3.5" />
    </span>
  );
}
