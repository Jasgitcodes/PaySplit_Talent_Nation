import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { formatKoboShort } from '../../../lib/money';
import { useDebouncedValue } from '../../../lib/use-debounced-value';
import { isSalarySimulationEnabled } from '../../salary-account/api/salary-account.queries';
import { useAdminOverviewQuery, useAdminUsersQuery } from '../api/admin.queries';
import { AdminLayout } from '../components/AdminLayout';
import {
  AdminBadge,
  AdminBreadcrumb,
  AdminEmptyState,
  AdminEyeIcon,
  AdminPagination,
  AdminSearchInput,
  AdminSegmentedFilter,
  AdminStatCard,
  AdminTableSkeleton,
} from '../components/AdminUi';
import { SimulateSalaryCreditModal } from '../components/SimulateSalaryCreditModal';
import type { AdminUserRow, VerificationFilter } from '../types/admin.types';
import { formatDateTime, formatOrdinalDay } from '../utils/admin-format';

const VERIFICATION_OPTIONS: { label: string; value: VerificationFilter }[] = [
  { label: 'All', value: 'all' },
  { label: 'Verified', value: 'verified' },
  { label: 'Unverified', value: 'unverified' },
];

export function AdminManageUsersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialVerification = (searchParams.get('verification') as VerificationFilter) || 'all';

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [verification, setVerification] = useState<VerificationFilter>(
    ['all', 'verified', 'unverified'].includes(initialVerification) ? initialVerification : 'all',
  );
  const [simulateUser, setSimulateUser] = useState<AdminUserRow | null>(null);
  const debouncedSearch = useDebouncedValue(search.trim(), 250);

  const { data: overview, isLoading: overviewLoading } = useAdminOverviewQuery();
  const { data: usersPage, isLoading: usersLoading } = useAdminUsersQuery({
    page,
    limit: 10,
    search: debouncedSearch || undefined,
    verification,
  });

  const handleVerificationChange = (next: VerificationFilter) => {
    setVerification(next);
    setPage(1);
    const params = new URLSearchParams(searchParams);
    if (next === 'all') params.delete('verification');
    else params.set('verification', next);
    setSearchParams(params, { replace: true });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Users</h1>
          <div className="mt-1">
            <AdminBreadcrumb items={[{ label: 'Dashboard', to: '/admin' }, { label: 'Manage Users' }]} />
          </div>
        </div>

        <section aria-label="User statistics" className="grid gap-4 sm:grid-cols-3">
          <AdminStatCard
            label="Total Users"
            value={overview?.totalUsers ?? 0}
            subtitle="Enrolled Employees"
            onClick={() => handleVerificationChange('all')}
            isLoading={overviewLoading}
          />
          <AdminStatCard
            label="Verified Users"
            value={overview?.verifiedUsers ?? 0}
            subtitle={`${overview?.verificationRate ?? 0}% verification rate`}
            onClick={() => handleVerificationChange('verified')}
            isLoading={overviewLoading}
          />
          <AdminStatCard
            label="Pending Verification"
            value={overview?.unverifiedUsers ?? 0}
            subtitle="Pending compliance ID review"
            onClick={() => handleVerificationChange('unverified')}
            isLoading={overviewLoading}
          />
        </section>

        <section className="rounded-[24px] border border-border-subtle bg-surface p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
            <h2 className="text-base font-semibold text-ink">All Employee</h2>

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
                options={VERIFICATION_OPTIONS}
                value={verification}
                onChange={handleVerificationChange}
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-border-subtle bg-surface">
            {usersLoading ? (
              <AdminTableSkeleton rows={6} cols={8} />
            ) : !usersPage?.items.length ? (
              <AdminEmptyState message="No employees match the current filter." />
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border-subtle text-xs font-medium text-ink-muted">
                    <th className="px-5 py-3">Employee</th>
                    <th className="px-3 py-3">Country</th>
                    <th className="px-3 py-3">Date Joined</th>
                    <th className="px-3 py-3">KYC Verification</th>
                    <th className="px-3 py-3">Salary Account</th>
                    <th className="px-3 py-3">Total Amount paid</th>
                    <th className="px-3 py-3">Pay date</th>
                    <th className="px-3 py-3">Salary Amount</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {usersPage.items.map((u) => (
                    <tr key={u.id} className="hover:bg-surface-subtle/60">
                      <td className="px-5 py-3.5">
                        <Link to={`/admin/users/${u.id}`} className="block">
                          <p className="font-medium text-ink hover:text-brand">{u.fullName}</p>
                          <p className="text-xs text-ink-muted">{u.email}</p>
                        </Link>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-ink-secondary">{u.country}</td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-xs text-ink-secondary">
                        {formatDateTime(u.joinedAt)}
                      </td>
                      <td className="px-3 py-3.5">
                        <p className={`text-xs font-medium ${u.isVerified ? 'text-success' : 'text-danger'}`}>
                          {u.verificationLabel}
                        </p>
                        <p className="text-xs text-ink-muted">{u.verificationMethod || '—'}</p>
                      </td>
                      <td className="px-3 py-3.5">
                        <p className="text-xs font-medium text-ink">
                          {u.salaryAccountBank ?? 'Not issued'}
                        </p>
                        <p className="font-mono text-xs text-ink-muted">
                          {u.salaryAccountNumber ?? '—'}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 font-medium text-ink">
                        {formatKoboShort(u.totalPaidKobo)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-ink-secondary">
                        {formatOrdinalDay(u.payDay)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 font-medium text-ink">
                        {u.salaryAmountKobo !== undefined ? formatKoboShort(u.salaryAmountKobo) : '—'}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          {u.paidThisCycle ? (
                            <AdminBadge tone="success">Paid</AdminBadge>
                          ) : isSalarySimulationEnabled ? (
                            <button
                              type="button"
                              disabled={!u.payInEligible}
                              title={
                                u.payInEligible
                                  ? `Simulate salary credit for ${u.fullName}`
                                  : u.payInReason || 'User is not eligible for salary pay-in'
                              }
                              onClick={() => setSimulateUser(u)}
                              className="rounded-lg bg-brand px-3 py-1.5 text-xs font-medium text-white transition-opacity hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              Pay salary
                            </button>
                          ) : null}
                          <Link
                            to={`/admin/users/${u.id}`}
                            aria-label={`View ${u.fullName}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink"
                          >
                            <AdminEyeIcon />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {usersPage && (
            <AdminPagination
              page={usersPage.page}
              totalPages={usersPage.totalPages}
              total={usersPage.total}
              shownCount={usersPage.items.length}
              onPageChange={setPage}
            />
          )}
        </section>
      </div>

      <SimulateSalaryCreditModal user={simulateUser} onClose={() => setSimulateUser(null)} />
    </AdminLayout>
  );
}
