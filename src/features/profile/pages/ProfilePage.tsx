import { AppShell } from '../../../components/layout/AppShell';
import { ThemeSelector } from '../../../components/ui/ThemeToggle';
import { useAuth } from '../../auth/hooks/useAuth';
import { PageHeader } from '../../destinations/components/controls';
import { useDashboardSummaryQuery } from '../../dashboard/api/dashboard.queries';
import { useKycCountriesQuery } from '../../kyc/api/kyc.queries';
import { useIncomeQuery } from '../../setup/api/setup.queries';
import { useProfileQuery } from '../api/profile.queries';
import { IncomeSettingsForm } from '../components/IncomeSettingsForm';
import { NotificationSettings } from '../components/NotificationSettings';
import { PersonalDetailsForm } from '../components/PersonalDetailsForm';
import { AccountDetailsCard, HelpCard, ProfileSummaryCard, WalletsCard } from '../components/ProfileSidebar';
import { SecuritySection } from '../components/SecuritySection';
import { SettingsSection } from '../components/profile-ui';

const FormSkeleton = ({ rows = 2 }: { rows?: number }) => (
  <div className="space-y-3 p-2" aria-busy="true">
    <div className="h-6 w-40 animate-pulse rounded bg-surface-muted" />
    {Array.from({ length: rows }, (_, i) => (
      <div key={i} className="h-24 animate-pulse rounded-2xl bg-surface-muted" />
    ))}
  </div>
);

export function ProfilePage() {
  const { user } = useAuth();
  const profileQuery = useProfileQuery();
  const incomeQuery = useIncomeQuery();
  const countriesQuery = useKycCountriesQuery();
  const summaryQuery = useDashboardSummaryQuery();

  // The profile endpoint is undocumented; /auth/me and the dashboard summary fill any gaps.
  const profile = profileQuery.data;
  const firstName = profile?.firstName ?? user?.firstName ?? '';
  const lastName = profile?.lastName ?? user?.lastName ?? '';
  const fullName = [firstName, lastName].filter(Boolean).join(' ') || 'Your account';
  const initials = `${firstName[0] ?? ''}${lastName[0] ?? ''}`.toUpperCase() || 'U';
  const summaryTier = summaryQuery.data?.tier;
  const tier = profile?.tier ?? (summaryTier !== undefined && summaryTier !== null ? String(summaryTier) : undefined);
  const kycApproved = (profile?.kycStatus ?? user?.kycStatus) === 'approved';

  return (
    <AppShell>
      <PageHeader title="Profile & Setting" crumbs={[{ label: 'Dashboard', to: '/app' }, { label: 'Profile & Setting' }]} />

      <div className="rounded-[28px] border border-border-subtle bg-surface p-3 sm:p-5">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,540px)_minmax(0,1fr)]">
          <div className="space-y-5">
            <ProfileSummaryCard
              fullName={fullName}
              initials={initials}
              tier={tier}
              accountId={profile?.accountId}
              memberSince={profile?.memberSince}
              profileImageUrl={profile?.profileImageUrl ?? user?.profileImageUrl}
            />
            <div className="rounded-3xl border border-border-subtle bg-surface-subtle pb-2">
              <AccountDetailsCard />
              <WalletsCard />
              <HelpCard />
            </div>
          </div>

          <div className="space-y-2 rounded-3xl border border-border-subtle bg-surface-subtle p-2">
            {profileQuery.isPending || countriesQuery.isPending ? (
              <FormSkeleton />
            ) : (
              <PersonalDetailsForm
                firstName={firstName}
                lastName={lastName}
                email={profile?.email ?? user?.email ?? ''}
                phoneNumber={profile?.phoneNumber}
                countryCode={profile?.countryCode}
                namesLocked={profile?.namesLocked ?? kycApproved}
                countries={countriesQuery.data ?? []}
              />
            )}
            {incomeQuery.isPending ? <FormSkeleton /> : <IncomeSettingsForm income={incomeQuery.data} />}
            <NotificationSettings initial={profile?.notificationPreferences} />
            <SettingsSection title="Appearance">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-base text-ink">Theme</p>
                  <p className="mt-1 text-[15px] text-ink-muted">Choose light, dark, or match your system appearance</p>
                </div>
                <ThemeSelector />
              </div>
            </SettingsSection>
            <SecuritySection passwordUpdatedAt={profile?.passwordUpdatedAt} />
            {profileQuery.isError && (
              <p className="px-5 pb-3 text-sm text-danger-strong">
                Some profile details couldn't be loaded.{' '}
                <button type="button" onClick={() => profileQuery.refetch()} className="font-medium underline">
                  Try again
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
