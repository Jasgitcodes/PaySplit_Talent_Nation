import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatKoboShort } from '../../../lib/money';
import { useDebouncedValue } from '../../../lib/use-debounced-value';
import {
  useAdminSalaryPaymentDetailQuery,
  useAdminSalaryPaymentsQuery,
} from '../api/admin.queries';
import { AdminLayout } from '../components/AdminLayout';
import {
  AdminBadge,
  AdminBreadcrumb,
  AdminEmptyState,
  AdminPagination,
  AdminSearchInput,
  AdminSegmentedFilter,
  AdminTableSkeleton,
} from '../components/AdminUi';
import { ReceiptModal } from '../components/ReceiptModal';
import { formatDateTime } from '../utils/admin-format';

type StatusFilter = '' | 'success' | 'pending' | 'failed';

const STATUS_OPTIONS: { label: string; value: StatusFilter }[] = [
  { label: 'All', value: '' },
  { label: 'Success', value: 'success' },
  { label: 'Pending', value: 'pending' },
  { label: 'Failed', value: 'failed' },
];

export function AdminSalaryPaymentsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<StatusFilter>('');
  const [selectedRef, setSelectedRef] = useState<string | null>(null);
  const debouncedSearch = useDebouncedValue(search.trim(), 250);

  const { data: paymentsPage, isLoading } = useAdminSalaryPaymentsQuery({
    page,
    limit: 10,
    search: debouncedSearch || undefined,
    status: status || undefined,
  });

  const { data: paymentDetail, isLoading: detailLoading } =
    useAdminSalaryPaymentDetailQuery(selectedRef);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Salary Payments</h1>
          <div className="mt-1">
            <AdminBreadcrumb
              items={[{ label: 'Dashboard', to: '/admin' }, { label: 'Salary Payments' }]}
            />
          </div>
        </div>

        <section className="rounded-2xl border border-border-subtle bg-surface">
          <div className="flex flex-col gap-3 border-b border-border-subtle px-4 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-5">
            <h2 className="text-base font-semibold text-ink">Full Salary Ledger</h2>
            <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              <AdminSearchInput
                value={search}
                onChange={(val) => {
                  setSearch(val);
                  setPage(1);
                }}
                placeholder="Search employee or Pay ID"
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

          <div className="overflow-x-auto">
            {isLoading ? (
              <AdminTableSkeleton rows={6} cols={6} />
            ) : !paymentsPage?.items.length ? (
              <AdminEmptyState message="No salary payments match your filter." />
            ) : (
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border-subtle text-xs font-medium text-ink-muted">
                    <th className="px-5 py-3">Employee</th>
                    <th className="px-3 py-3">Pay ID</th>
                    <th className="px-3 py-3">Sender</th>
                    <th className="px-3 py-3">Date</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Amount</th>
                    <th className="px-5 py-3 text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {paymentsPage.items.map((p) => (
                    <tr key={p.reference} className="hover:bg-surface-subtle/60">
                      <td className="px-5 py-3.5">
                        {p.userId ? (
                          <Link to={`/admin/users/${p.userId}`} className="block">
                            <p className="font-medium text-ink hover:text-brand">{p.employeeName}</p>
                            <p className="text-xs text-ink-muted">{p.employeeEmail}</p>
                          </Link>
                        ) : (
                          <div>
                            <p className="font-medium text-ink">{p.employeeName}</p>
                            <p className="text-xs text-ink-muted">{p.employeeEmail}</p>
                          </div>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 font-mono text-xs text-ink-secondary">
                        {p.reference}
                      </td>
                      <td className="px-3 py-3.5 text-ink-secondary">{p.senderName || '—'}</td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-xs text-ink-secondary">
                        {formatDateTime(p.createdAt)}
                      </td>
                      <td className="px-3 py-3.5">
                        <AdminBadge status={p.status}>{p.status}</AdminBadge>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 font-medium text-brand">
                        {formatKoboShort(p.amountKobo)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedRef(p.reference)}
                          className="rounded-lg border border-border-subtle px-2.5 py-1 text-xs font-medium text-ink-secondary hover:bg-surface-subtle hover:text-ink"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {paymentsPage && (
            <AdminPagination
              page={paymentsPage.page}
              totalPages={paymentsPage.totalPages}
              total={paymentsPage.total}
              shownCount={paymentsPage.items.length}
              onPageChange={setPage}
            />
          )}
        </section>
      </div>

      <ReceiptModal
        open={Boolean(selectedRef)}
        isLoading={detailLoading}
        onClose={() => setSelectedRef(null)}
        data={
          paymentDetail
            ? {
                title: 'Salary Payment Receipt',
                reference: paymentDetail.reference,
                providerReference: paymentDetail.providerReference,
                status: paymentDetail.status,
                amountKobo: paymentDetail.amountKobo,
                direction: 'in',
                date: paymentDetail.completedAt ?? paymentDetail.createdAt,
                counterpartyLabel: 'Employee',
                counterpartyValue: `${paymentDetail.employeeName} (${paymentDetail.employeeEmail})`,
                narration: paymentDetail.narration ?? paymentDetail.senderName,
              }
            : null
        }
      />
    </AdminLayout>
  );
}
