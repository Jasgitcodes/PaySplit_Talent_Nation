import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatKoboShort } from '../../../lib/money';
import { useDebouncedValue } from '../../../lib/use-debounced-value';
import {
  useAdminMeQuery,
  useAdminOverviewQuery,
  useAdminSalaryPaymentDetailQuery,
  useAdminSalaryPaymentsQuery,
  useAdminUsersQuery,
} from '../api/admin.queries';
import { AdminLayout } from '../components/AdminLayout';
import {
  AdminBadge,
  AdminEmptyState,
  AdminEyeIcon,
  AdminRowCheckbox,
  AdminSearchInput,
  AdminStatCard,
  AdminTableSkeleton,
} from '../components/AdminUi';
import { ReceiptModal } from '../components/ReceiptModal';
import { formatLongDate, formatShortDate, getGreeting } from '../utils/admin-format';

export function AdminOverviewPage() {
  const { data: admin } = useAdminMeQuery();
  const { data: overview, isLoading: overviewLoading } = useAdminOverviewQuery();

  const [userSearch, setUserSearch] = useState('');
  const [paymentSearch, setPaymentSearch] = useState('');
  const debouncedUserSearch = useDebouncedValue(userSearch.trim(), 250);
  const debouncedPaymentSearch = useDebouncedValue(paymentSearch.trim(), 250);

  const [selectedRef, setSelectedRef] = useState<string | null>(null);

  const { data: recentUsers, isLoading: usersLoading } = useAdminUsersQuery({
    page: 1,
    limit: 5,
    search: debouncedUserSearch || undefined,
  });

  const { data: recentPayments, isLoading: paymentsLoading } = useAdminSalaryPaymentsQuery({
    page: 1,
    limit: 5,
    search: debouncedPaymentSearch || undefined,
  });

  const { data: paymentDetail, isLoading: detailLoading } = useAdminSalaryPaymentDetailQuery(selectedRef);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <section>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {getGreeting()}, {admin?.firstName || 'Admin'}!
          </h1>
          <p className="mt-1 text-sm text-ink-muted">{formatLongDate()}</p>
        </section>

        <section aria-label="Overview statistics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <AdminStatCard
            label="Total Users"
            value={overview?.totalUsers ?? 0}
            subtitle="Enrolled Employees"
            actionLabel="Browse/view all"
            to="/admin/users"
            isLoading={overviewLoading}
          />
          <AdminStatCard
            label="Verified Users"
            value={overview?.verifiedUsers ?? 0}
            subtitle={`${overview?.verificationRate ?? 0}% verification rate`}
            to="/admin/users?verification=verified"
            isLoading={overviewLoading}
          />
          <AdminStatCard
            label="Pending Verification"
            value={overview?.unverifiedUsers ?? 0}
            subtitle="Pending compliance ID review"
            to="/admin/users?verification=unverified"
            isLoading={overviewLoading}
          />
          <AdminStatCard
            label="Total Salary Paid"
            value={formatKoboShort(overview?.totalSalaryPaidKobo ?? 0)}
            subtitle={`disbursed to ${overview?.paidEmployeesCount ?? 0} employees`}
            to="/admin/salary-payments"
            isLoading={overviewLoading}
          />
        </section>

        <section className="rounded-[24px] border border-border-subtle bg-surface p-4 sm:p-5">
          <div className="grid gap-5 lg:grid-cols-2">
            {/* Recent Users */}
            <div className="flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
                <h2 className="text-base font-semibold text-ink">Recent Users</h2>
                <AdminSearchInput
                  value={userSearch}
                  onChange={setUserSearch}
                  placeholder="Search"
                  className="w-44 sm:w-52"
                />
              </div>

              <div className="flex-1 overflow-x-auto rounded-2xl border border-border-subtle bg-surface">
                {usersLoading ? (
                  <AdminTableSkeleton rows={5} cols={6} />
                ) : !recentUsers?.items.length ? (
                  <AdminEmptyState message="No users found." />
                ) : (
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-border-subtle text-xs font-medium text-ink-muted">
                        <th className="w-10 py-3 pl-4 pr-2">
                          <span className="sr-only">Select</span>
                        </th>
                        <th className="px-3 py-3">Employee</th>
                        <th className="px-3 py-3">Joined</th>
                        <th className="px-3 py-3">Verification</th>
                        <th className="px-3 py-3">Status</th>
                        <th className="py-3 pl-3 pr-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle">
                      {recentUsers.items.map((u) => (
                        <tr key={u.id} className="hover:bg-surface-subtle/60">
                          <td className="py-3 pl-4 pr-2">
                            <AdminRowCheckbox label={`Select ${u.fullName}`} />
                          </td>
                          <td className="px-3 py-3">
                            <Link to={`/admin/users/${u.id}`} className="block">
                              <p className="font-medium text-ink hover:text-brand">{u.fullName}</p>
                              <p className="text-xs text-ink-muted">{u.email}</p>
                            </Link>
                          </td>
                          <td className="whitespace-nowrap px-3 py-3 text-xs text-ink-secondary">
                            {formatShortDate(u.joinedAt)}
                          </td>
                          <td className="px-3 py-3 text-xs font-medium text-ink-secondary">
                            {u.verificationLabel}
                          </td>
                          <td className="px-3 py-3">
                            <AdminBadge status={u.accountStatus}>{u.accountStatus}</AdminBadge>
                          </td>
                          <td className="py-3 pl-3 pr-4 text-right">
                            <Link
                              to={`/admin/users/${u.id}`}
                              aria-label={`View ${u.fullName}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink"
                            >
                              <AdminEyeIcon />
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 text-xs">
                <span className="text-ink-muted">
                  Showing {recentUsers?.items.length ?? 0} of {recentUsers?.total ?? 0} activity entries
                </span>
                <Link to="/admin/users" className="font-medium text-brand hover:underline">
                  View Full List ›
                </Link>
              </div>
            </div>

            {/* Recent Salary Payment */}
            <div className="flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
                <h2 className="text-base font-semibold text-ink">Recent Salary payment</h2>
                <AdminSearchInput
                  value={paymentSearch}
                  onChange={setPaymentSearch}
                  placeholder="Search"
                  className="w-44 sm:w-52"
                />
              </div>

              <div className="flex-1 overflow-x-auto rounded-2xl border border-border-subtle bg-surface">
                {paymentsLoading ? (
                  <AdminTableSkeleton rows={5} cols={5} />
                ) : !recentPayments?.items.length ? (
                  <AdminEmptyState message="No salary payments found." />
                ) : (
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-border-subtle text-xs font-medium text-ink-muted">
                        <th className="py-3 pl-4 pr-3">Employee</th>
                        <th className="px-3 py-3">Pay ID</th>
                        <th className="px-3 py-3">Status</th>
                        <th className="px-3 py-3">Amount</th>
                        <th className="py-3 pl-3 pr-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle">
                      {recentPayments.items.map((p) => (
                        <tr key={p.reference} className="hover:bg-surface-subtle/60">
                          <td className="py-3 pl-4 pr-3">
                            <div className="flex items-center gap-2.5">
                              <span
                                aria-hidden="true"
                                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-semibold text-brand"
                              >
                                ₦
                              </span>
                              <div className="min-w-0">
                                <p className="truncate font-medium text-ink">{p.employeeName}</p>
                                <p className="truncate text-xs text-ink-muted">{p.employeeEmail}</p>
                              </div>
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-3 py-3 font-mono text-xs text-ink-secondary">
                            {p.reference}
                          </td>
                          <td className="px-3 py-3">
                            <AdminBadge status={p.status}>{p.status}</AdminBadge>
                          </td>
                          <td className="whitespace-nowrap px-3 py-3 font-medium text-brand">
                            {formatKoboShort(p.amountKobo)}
                          </td>
                          <td className="py-3 pl-3 pr-4 text-right">
                            <button
                              type="button"
                              onClick={() => setSelectedRef(p.reference)}
                              aria-label={`View receipt ${p.reference}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink"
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
                                <path d="M12 17V3" />
                                <path d="m6 11 6 6 6-6" />
                                <path d="M19 21H5" />
                              </svg>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 text-xs">
                <span className="text-ink-muted">
                  Showing {recentPayments?.items.length ?? 0} of {recentPayments?.total ?? 0} activity entries
                </span>
                <Link to="/admin/salary-payments" className="font-medium text-brand hover:underline">
                  View Full Ledger ›
                </Link>
              </div>
            </div>
          </div>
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
