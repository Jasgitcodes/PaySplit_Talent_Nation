import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { formatKoboShort } from '../../../../lib/money';
import { useAdminUserVerificationQuery } from '../../api/admin.queries';
import { AdminBadge } from '../AdminUi';
import { formatShortDate } from '../../utils/admin-format';

export function UserVerificationTab({ userId }: { userId: string }) {
  const { data, isLoading } = useAdminUserVerificationQuery(userId);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!data?.accountNumber || data.accountNumber === '—') return;
    await navigator.clipboard.writeText(data.accountNumber);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  if (isLoading) {
    return (
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="h-80 animate-pulse rounded-2xl bg-surface-muted lg:col-span-5" />
        <div className="h-80 animate-pulse rounded-2xl bg-surface-muted lg:col-span-7" />
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left column: Account Details & Other Details */}
      <div className="space-y-6 rounded-2xl border border-border-subtle bg-surface p-5 lg:col-span-5">
        <div>
          <h2 className="text-base font-semibold text-ink">Account Details</h2>
          <div className="mt-3 space-y-3 rounded-xl border border-border-subtle p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-ink-muted">Account Number:</p>
                <p className="mt-1 break-all font-mono text-xl font-semibold tracking-tight text-ink sm:text-2xl">
                  {data?.accountNumber ?? '—'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy account number"
                title={copied ? 'Copied' : 'Copy account number'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-secondary hover:bg-surface-subtle hover:text-ink"
              >
                {copied ? <Check className="h-4 w-4 text-success" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
              </button>
            </div>

            <div>
              <p className="text-xs text-ink-muted">Account Name:</p>
              <p className="mt-0.5 text-sm font-semibold text-ink">{data?.accountName ?? '—'}</p>
            </div>

            <div>
              <p className="text-xs text-ink-muted">Bank Name:</p>
              <p className="mt-0.5 text-sm font-semibold text-ink">{data?.bankName ?? '—'}</p>
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-base font-semibold text-ink">Other Details</h2>
          <div className="mt-3 space-y-3 rounded-xl border border-border-subtle p-4">
            <div>
              <p className="text-xs text-ink-muted">Salary Amount</p>
              <p className="mt-0.5 text-sm font-semibold text-ink">
                {data?.salaryAmountKobo ? formatKoboShort(data.salaryAmountKobo) : '—'}
              </p>
            </div>
            <div>
              <p className="text-xs text-ink-muted">Phone Number:</p>
              <p className="mt-0.5 text-sm font-semibold text-ink">{data?.phoneNumber ?? '—'}</p>
            </div>
            <div>
              <p className="text-xs text-ink-muted">
                {data?.identityType ? `Government ID (${data.identityType}):` : 'Government ID / BVN / NIN:'}
              </p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-ink">
                {data?.maskedIdentity ?? '—'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Right column: KYC Verification Checklist */}
      <div className="rounded-2xl border border-border-subtle bg-surface p-5 lg:col-span-7">
        <h2 className="text-base font-semibold text-ink">KYC Verification Checklist:</h2>

        {!data?.checklist.length ? (
          <p className="mt-4 text-sm text-ink-muted">No verification submissions recorded yet.</p>
        ) : (
          <div className="mt-4 divide-y divide-border-subtle rounded-xl border border-border-subtle">
            {data.checklist.map((item) => (
              <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="text-sm font-medium text-ink">{item.title}</p>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    Submitted: {formatShortDate(item.submittedAt)}
                  </p>
                </div>

                <div className="text-right">
                  <AdminBadge status={item.status}>{item.status}</AdminBadge>
                  {item.verifiedBy && (
                    <p className="mt-1 text-xs text-ink-muted">by: {item.verifiedBy}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
