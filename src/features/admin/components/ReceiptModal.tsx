import { useEffect } from 'react';
import { formatKobo } from '../../../lib/money';
import { formatDateTime } from '../utils/admin-format';
import { AdminBadge } from './AdminUi';

export interface ReceiptModalData {
  title: string;
  reference: string;
  providerReference?: string;
  status: string;
  amountKobo: number;
  direction?: 'in' | 'out';
  date?: string;
  counterpartyLabel?: string;
  counterpartyValue?: string;
  category?: string;
  narration?: string;
}

export function ReceiptModal({
  open,
  isLoading,
  data,
  onClose,
}: {
  open: boolean;
  isLoading?: boolean;
  data?: ReceiptModalData | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-overlay/50 p-4 animate-overlay-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
    >
      <div
        className="w-full max-w-md rounded-2xl border border-border-subtle bg-surface p-6 shadow-2xl animate-dialog-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="receipt-modal-title" className="text-lg font-semibold text-ink">
              {data?.title ?? 'Payment Receipt'}
            </h2>
            {data?.reference && (
              <p className="mt-0.5 text-xs font-mono text-ink-muted">{data.reference}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-subtle hover:text-ink"
          >
            ✕
          </button>
        </div>

        {isLoading ? (
          <div className="mt-6 space-y-3">
            <div className="h-10 w-40 animate-pulse rounded-lg bg-surface-muted" />
            <div className="h-24 animate-pulse rounded-xl bg-surface-muted" />
          </div>
        ) : data ? (
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between rounded-xl bg-surface-subtle p-4">
              <div>
                <p className="text-xs text-ink-muted">Amount</p>
                <p className="mt-0.5 text-2xl font-semibold text-ink">
                  {data.direction === 'out' ? '-' : ''}
                  {formatKobo(data.amountKobo)}
                </p>
              </div>
              <AdminBadge status={data.status}>{data.status}</AdminBadge>
            </div>

            <dl className="divide-y divide-border-subtle rounded-xl border border-border-subtle text-sm">
              {data.counterpartyValue && (
                <div className="flex justify-between gap-4 px-4 py-2.5">
                  <dt className="text-ink-muted">{data.counterpartyLabel ?? 'Party'}</dt>
                  <dd className="text-right font-medium text-ink">{data.counterpartyValue}</dd>
                </div>
              )}
              {data.category && (
                <div className="flex justify-between gap-4 px-4 py-2.5">
                  <dt className="text-ink-muted">Category</dt>
                  <dd className="font-medium text-ink">{data.category}</dd>
                </div>
              )}
              <div className="flex justify-between gap-4 px-4 py-2.5">
                <dt className="text-ink-muted">Date</dt>
                <dd className="font-medium text-ink">{formatDateTime(data.date)}</dd>
              </div>
              {data.providerReference && (
                <div className="flex justify-between gap-4 px-4 py-2.5">
                  <dt className="text-ink-muted">Provider Ref</dt>
                  <dd className="font-mono text-xs font-medium text-ink">{data.providerReference}</dd>
                </div>
              )}
              {data.narration && (
                <div className="flex justify-between gap-4 px-4 py-2.5">
                  <dt className="text-ink-muted">Narration</dt>
                  <dd className="text-right font-medium text-ink">{data.narration}</dd>
                </div>
              )}
            </dl>
          </div>
        ) : (
          <p className="mt-6 text-sm text-ink-muted">Unable to load receipt details.</p>
        )}
      </div>
    </div>
  );
}
