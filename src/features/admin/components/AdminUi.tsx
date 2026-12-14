import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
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
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-ink-muted"
          aria-hidden="true"
        >
          <path d="m9 18 6-6-6-6" />
        </svg>
      </div>

      <div className="mt-4">
        {isLoading ? (
          <div className="h-8 w-24 animate-pulse rounded-lg bg-surface-muted" />
        ) : (
          <p className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{value}</p>
        )}
        <div className="mt-2 flex items-center justify-between gap-2 text-xs">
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
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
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
    <div className="inline-flex rounded-xl border border-border-subtle bg-surface-subtle p-1">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={cn(
              'rounded-lg px-3 py-1 text-xs font-medium transition-colors',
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
  const pages = Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
    if (totalPages <= 5) return i + 1;
    if (page <= 3) return i + 1;
    if (page >= totalPages - 2) return totalPages - 4 + i;
    return page - 2 + i;
  });

  return (
    <div className="flex flex-col items-center justify-between gap-3 px-1 pt-4 text-xs text-ink-muted sm:flex-row">
      <span>
        Showing {shownCount} of {total.toLocaleString()} activity entries
      </span>

      {totalPages > 1 && (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            aria-label="Previous page"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-border-subtle bg-surface text-ink disabled:opacity-40"
          >
            ‹
          </button>
          {pages.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium transition-colors',
                p === page
                  ? 'bg-ink text-surface'
                  : 'border border-border-subtle bg-surface text-ink hover:bg-surface-subtle',
              )}
            >
              {p}
            </button>
          ))}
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
  return (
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
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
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
