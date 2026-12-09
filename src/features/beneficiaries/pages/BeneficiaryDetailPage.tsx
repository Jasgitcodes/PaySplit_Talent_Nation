import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AppShell } from '../../../components/layout/AppShell';
import { Button } from '../../../components/ui/Button';
import { isApiError } from '../../../lib/api-error';
import { formatKoboShort } from '../../../lib/money';
import { ConfirmDialog } from '../../destinations/components/ConfirmDialog';
import { EmptyState, PageHeader, Panel, Spinner, StatusBadge, TablePagination } from '../../destinations/components/controls';
import { LinkedRuleCard, StatCard } from '../../destinations/components/DetailBlocks';
import { ArrowLeftIcon, CheckIcon, CopyIcon, EyeIcon, PencilIcon, TrashIcon } from '../../destinations/components/icons';
import { LedgerTable } from '../../destinations/components/LedgerTable';
import { SplitRuleFormModal } from '../../split-rules/components/SplitRuleFormModal';
import {
  useBeneficiaryQuery,
  useBeneficiaryTransactionsQuery,
  useDeleteBeneficiaryMutation,
} from '../api/beneficiaries.queries';
import { BeneficiaryFormModal } from '../components/BeneficiaryFormModal';

const PAGE_SIZE = 10;

type OpenModal = 'edit' | 'rule' | 'delete' | null;

export function BeneficiaryDetailPage() {
  const { beneficiaryId = '' } = useParams();
  const navigate = useNavigate();
  const beneficiaryQuery = useBeneficiaryQuery(beneficiaryId);
  const beneficiary = beneficiaryQuery.data;
  const deleteBeneficiary = useDeleteBeneficiaryMutation();
  const [openModal, setOpenModal] = useState<OpenModal>(null);
  const [page, setPage] = useState(1);
  const historyQuery = useBeneficiaryTransactionsQuery(beneficiaryId, { page, limit: PAGE_SIZE });
  const history = historyQuery.data;

  const crumbs = [
    { label: 'Dashboard', to: '/app' },
    { label: 'Destinations', to: '/app/destinations?tab=beneficiaries' },
    { label: beneficiary?.accountName ?? 'Beneficiary' },
  ];

  if (beneficiaryQuery.isPending) {
    return (
      <AppShell>
        <PageHeader title="Destinations" crumbs={crumbs} />
        <Panel><Spinner /></Panel>
      </AppShell>
    );
  }

  if (beneficiaryQuery.isError || !beneficiary) {
    const notFound = isApiError(beneficiaryQuery.error, 404);
    return (
      <AppShell>
        <PageHeader title="Destinations" crumbs={crumbs} />
        <Panel>
          <EmptyState
            title={notFound ? 'Beneficiary not found' : "We couldn't load this beneficiary"}
            description={notFound ? 'They may have been removed.' : 'Check your connection and try again.'}
            action={
              <Link to="/app/destinations?tab=beneficiaries">
                <Button variant="secondary" className="h-10 text-sm">Back to Beneficiaries</Button>
              </Link>
            }
          />
        </Panel>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <PageHeader title="Destinations" crumbs={crumbs} />
      <Panel>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to="/app/destinations?tab=beneficiaries"
              aria-label="Back to Beneficiaries"
              className="rounded-lg p-1.5 text-ink hover:bg-surface-muted"
            >
              <ArrowLeftIcon size={24} />
            </Link>
            <h2 className="truncate text-2xl font-medium text-ink">{beneficiary.accountName}</h2>
            {beneficiary.status === 'paused' && <StatusBadge status="paused" />}
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" className="h-11 px-4 text-[15px] font-medium text-ink" onClick={() => setOpenModal('edit')}>
              <PencilIcon size={20} /> Edit
            </Button>
            <Button
              variant="ghost"
              className="h-11 px-4 text-[15px] font-medium text-danger hover:bg-danger-soft"
              onClick={() => setOpenModal('delete')}
            >
              <TrashIcon size={20} /> Remove
            </Button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(300px,380px)_1fr]">
          <aside className="space-y-4 rounded-3xl border border-border-subtle bg-surface-subtle p-3">
            <StatCard
              label="Total Allocated"
              value={beneficiary.totalAllocated !== undefined ? formatKoboShort(beneficiary.totalAllocated) : '—'}
              caption="Cumulative salary split"
            />

            <h3 className="px-3 pt-2 text-xl text-ink">Linked Rule</h3>
            <LinkedRuleCard
              layout="stacked"
              rule={beneficiary.linkedRule}
              onReconfigure={() => setOpenModal('rule')}
              onCreate={() => setOpenModal('rule')}
            />

            <AccountDetails
              accountNumber={beneficiary.accountNumber}
              maskedAccountNumber={beneficiary.maskedAccountNumber}
              rows={[
                ['Account Name', beneficiary.accountName],
                ['Bank Name', beneficiary.bankName],
                ['Category', beneficiary.categoryName],
                ['Narration', beneficiary.narration],
              ]}
            />
          </aside>

          <section className="min-w-0 rounded-3xl border border-border-subtle bg-surface-subtle p-2 sm:p-3">
            <h3 className="px-3 py-3 text-xl text-ink">Transfer History</h3>
            <div className="overflow-hidden rounded-2xl border border-border-subtle bg-surface">
              <LedgerTable
                compact
                tone="beneficiary"
                entries={history?.items ?? []}
                isLoading={historyQuery.isPending}
                error={historyQuery.error}
                emptyTitle="No transfers yet"
                emptyDescription="Salary split transfers to this beneficiary will show here."
              />
            </div>
            {history && history.total > 0 && (
              <TablePagination
                page={history.page}
                totalPages={history.totalPages}
                shown={history.items.length}
                total={history.total}
                noun="transfers"
                onPageChange={setPage}
              />
            )}
          </section>
        </div>
      </Panel>

      {openModal === 'edit' && <BeneficiaryFormModal beneficiary={beneficiary} onClose={() => setOpenModal(null)} />}
      {openModal === 'rule' && (
        <SplitRuleFormModal
          destination={{
            type: 'beneficiary',
            id: beneficiary.id,
            name: beneficiary.accountName,
            detail: [beneficiary.bankName, beneficiary.maskedAccountNumber].filter(Boolean).join(' · '),
          }}
          rule={beneficiary.linkedRule}
          onClose={() => setOpenModal(null)}
        />
      )}
      {openModal === 'delete' && (
        <ConfirmDialog
          title={`Remove ${beneficiary.accountName}?`}
          description="Their split rule is deleted too. Past transfers stay in your transaction history."
          confirmLabel="Remove"
          destructive
          isLoading={deleteBeneficiary.isPending}
          error={deleteBeneficiary.error}
          onCancel={() => {
            setOpenModal(null);
            deleteBeneficiary.reset();
          }}
          onConfirm={() =>
            deleteBeneficiary.mutate(beneficiary.id, {
              onSuccess: () => navigate('/app/destinations?tab=beneficiaries', { replace: true }),
            })
          }
        />
      )}
    </AppShell>
  );
}

function AccountDetails({
  accountNumber,
  maskedAccountNumber,
  rows,
}: {
  accountNumber?: string;
  maskedAccountNumber: string;
  rows: Array<[string, string | undefined]>;
}) {
  const [copied, setCopied] = useState(false);
  const [revealed, setRevealed] = useState(false);
  // Only offer reveal/copy when the API sent the full number (it may send it masked).
  const canCopy = Boolean(accountNumber && /^\d{10}$/.test(accountNumber));

  const copy = async () => {
    if (!accountNumber) return;
    try {
      await navigator.clipboard.writeText(accountNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard blocked (insecure context / permissions): nothing useful to show.
    }
  };

  return (
    <div className="rounded-3xl border border-border-subtle bg-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-ink-muted">Account Number:</p>
        {canCopy && (
          <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setRevealed((v) => !v)}
            aria-label={revealed ? 'Hide account number' : 'Show account number'}
            className="rounded-lg p-1 text-ink hover:bg-surface-muted"
          >
            <EyeIcon size={22} />
          </button>
          <button
            type="button"
            onClick={copy}
            aria-label={copied ? 'Copied' : 'Copy account number'}
            className="rounded-lg p-1 text-ink hover:bg-surface-muted"
          >
            {copied ? <CheckIcon size={22} className="text-success" /> : <CopyIcon size={22} />}
          </button>
          </div>
        )}
      </div>
      <p className="mt-1 break-all text-4xl font-medium tracking-tight text-ink tabular-nums">
        {canCopy && revealed ? accountNumber : maskedAccountNumber}
      </p>
      <dl className="mt-5 space-y-3">
        {rows
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-ink-muted">{label}:</dt>
              <dd className="mt-0.5 text-lg text-ink">{value}</dd>
            </div>
          ))}
      </dl>
    </div>
  );
}
