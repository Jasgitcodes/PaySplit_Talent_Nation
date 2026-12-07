import { Link } from 'react-router-dom';
import { AppShell } from '../../../components/layout/AppShell';
import { Button } from '../../../components/ui/Button';
import { useAuth } from '../../auth/hooks/useAuth';

export function DashboardPlaceholderPage() {
  const { user, onboarding } = useAuth();

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-2xl border border-[#EAECF0] bg-white p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-[#101828]">
              Welcome, {user?.firstName ?? 'User'}
            </h1>
            <p className="mt-1 text-sm text-[#667085]">
              Authentication and KYC are active. Drop the Dashboard / Wallets / Split Rules layers next to build out this workspace.
            </p>
          </div>
          <Link to="/app/kyc" className="shrink-0">
            <Button className="h-10 px-4 text-sm">Complete KYC</Button>
          </Link>
        </div>

        {onboarding && (
          <div className="rounded-2xl border border-[#EAECF0] bg-white p-6">
            <h2 className="text-sm font-semibold text-[#101828]">Onboarding Status</h2>
            <pre className="mt-3 overflow-x-auto rounded-xl bg-[#F2F4F7] p-4 text-xs text-[#344054]">
              {JSON.stringify(onboarding, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </AppShell>
  );
}
