import { useParams, useSearchParams } from 'react-router-dom';
import { Avatar } from '../../../components/ui/Avatar';
import { koboToNaira } from '../../../lib/money';
import { cn } from '../../../lib/utils';
import { useAdminUserDetailQuery } from '../api/admin.queries';
import { AdminLayout } from '../components/AdminLayout';
import { AdminBadge, AdminBreadcrumb, AdminStatCard } from '../components/AdminUi';
import { UserBeneficiariesTab } from '../components/user-detail/UserBeneficiariesTab';
import { UserSplitTab } from '../components/user-detail/UserSplitTab';
import { UserTransactionsTab } from '../components/user-detail/UserTransactionsTab';
import { UserVerificationTab } from '../components/user-detail/UserVerificationTab';
import { UserWalletsTab } from '../components/user-detail/UserWalletsTab';
import { formatIsoDate, formatOrdinalDay } from '../utils/admin-format';

type UserDetailTab = 'transactions' | 'split' | 'wallets' | 'beneficiary' | 'verification';

const USER_TABS: { id: UserDetailTab; label: string }[] = [
  { id: 'transactions', label: 'Transactions' },
  { id: 'split', label: 'Split' },
  { id: 'wallets', label: 'Wallets' },
  { id: 'beneficiary', label: 'Beneficiary' },
  { id: 'verification', label: 'Profile & Verification' },
];

export function AdminUserDetailPage() {
  const { id = '' } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('tab') as UserDetailTab | null;
  const activeTab: UserDetailTab =
    rawTab && USER_TABS.some((t) => t.id === rawTab) ? rawTab : 'transactions';

  const { data: user, isLoading } = useAdminUserDetailQuery(id);

  const setTab = (tab: UserDetailTab) => {
    const next = new URLSearchParams(searchParams);
    if (tab === 'transactions') next.delete('tab');
    else next.set('tab', tab);
    setSearchParams(next, { replace: true });
  };

  const initials =
    `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`.toUpperCase() || 'U';

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Users</h1>
          <div className="mt-1">
            <AdminBreadcrumb
              items={[
                { label: 'Dashboard', to: '/admin' },
                { label: 'Manage Users', to: '/admin/users' },
                { label: user?.fullName ?? 'Employee' },
              ]}
            />
          </div>
        </div>

        {/* User Header Card */}
        <section className="rounded-2xl bg-surface-subtle p-5 sm:p-6">
          {isLoading ? (
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 animate-pulse rounded-full bg-surface-muted" />
              <div className="space-y-2">
                <div className="h-6 w-48 max-w-full animate-pulse rounded bg-surface-muted" />
                <div className="h-4 w-48 max-w-full animate-pulse rounded bg-surface-muted sm:w-72" />
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
              <Avatar src={user?.profileImageUrl} initials={initials} className="h-14 w-14 text-base sm:h-16 sm:w-16 sm:text-lg" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-xl font-semibold text-ink">{user?.fullName ?? 'Employee'}</h2>
                  <AdminBadge tone={user?.isVerified ? 'success' : 'warning'}>
                    {user?.verificationLabel ?? 'Unverified'}
                  </AdminBadge>
                </div>
                <p className="mt-1 flex flex-wrap items-center gap-x-5 gap-y-1 break-words text-sm text-ink-secondary">
                  <span className="min-w-0 truncate">{user?.email}</span>
                  {user?.country && <span>Country: {user.country}</span>}
                  {user?.joinedAt && <span>Joined: {formatIsoDate(user.joinedAt)}</span>}
                </p>
              </div>
            </div>
          )}
        </section>

        {/* 4 Stat Cards */}
        <section aria-label="Employee metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <AdminStatCard
            label="Active Wallet"
            value={user?.activeWalletsCount ?? 0}
            subtitle={`Cumulative balance: NGN ${koboToNaira(user?.cumulativeWalletBalanceKobo ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            onClick={() => setTab('wallets')}
            isLoading={isLoading}
          />
          <AdminStatCard
            label="Saved Beneficiaries"
            value={user?.savedBeneficiariesCount ?? 0}
            subtitle={
              user?.beneficiaryCategoriesCount
                ? `Across ${user.beneficiaryCategoriesCount} categories`
                : 'Saved payout recipients'
            }
            onClick={() => setTab('beneficiary')}
            isLoading={isLoading}
          />
          <AdminStatCard
            label="Active Split Rule"
            value={user?.activeSplitRulesCount ?? 0}
            onClick={() => setTab('split')}
            isLoading={isLoading}
          />
          <AdminStatCard
            label="Expected Salary Date"
            value={
              user?.expectedSalaryDay
                ? `${formatOrdinalDay(user.expectedSalaryDay)} of month`
                : 'Not set'
            }
            onClick={() => setTab('verification')}
            isLoading={isLoading}
          />
        </section>

        {/* Sub-tabs */}
        <div
          role="tablist"
          aria-label="User details"
          className="flex w-full gap-1 overflow-x-auto rounded-xl border border-border-subtle bg-surface-subtle p-1 sm:inline-flex sm:w-auto"
        >
          {USER_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setTab(tab.id)}
                className={cn(
                  'shrink-0 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-medium transition-colors sm:text-sm',
                  active
                    ? 'bg-surface text-ink shadow-xs'
                    : 'text-ink-muted hover:text-ink',
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Active Tab Content */}
        <section className="rounded-[24px] border border-border-subtle bg-surface p-4 sm:p-5">
          {activeTab === 'transactions' && <UserTransactionsTab userId={id} />}
          {activeTab === 'split' && <UserSplitTab userId={id} />}
          {activeTab === 'wallets' && <UserWalletsTab userId={id} />}
          {activeTab === 'beneficiary' && <UserBeneficiariesTab userId={id} />}
          {activeTab === 'verification' && <UserVerificationTab userId={id} />}
        </section>
      </div>
    </AdminLayout>
  );
}
