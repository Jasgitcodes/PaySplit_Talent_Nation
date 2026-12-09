import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AppShell } from '../../../components/layout/AppShell';
import { FormAlert } from '../../../components/ui/FormAlert';
import { useAuth } from '../../auth/hooks/useAuth';
import { SignOutDialog } from '../../auth/components/SignOutDialog';
import { AccountDetailsDialog } from '../../salary-account/components/AccountDetailsDialog';
import { SetupWizardModal } from '../../setup/components/SetupWizardModal';
import { SplitRuleFormModal, type RuleDestination } from '../../split-rules/components/SplitRuleFormModal';
import { WalletFormModal } from '../../wallets/components/WalletFormModal';
import { useDashboardSummaryQuery } from '../api/dashboard.queries';
import { CashFlowChart } from '../components/CashFlowChart';
import { DashboardHero } from '../components/DashboardHero';
import { DashboardWalletsCard } from '../components/DashboardWalletsCard';
import { OnboardingBanner, OnboardingChecklistDialog } from '../components/Onboarding';
import { isOnboardingComplete, toOnboardingView } from '../components/onboarding-view';
import { RecentActivityCard } from '../components/RecentActivityCard';
import { SalaryPartitionCard } from '../components/SalaryPartitionCard';
import { SummaryCards } from '../components/SummaryCards';

/** Navigate to /app with this state to open the setup wizard (e.g. from "Continue to Setup Checklist"). */
export interface DashboardLocationState {
  openSetup?: boolean;
}

type Dialog = 'account' | 'sign-out' | 'onboarding' | 'setup' | 'create-wallet' | null;

export function DashboardPage() {
  const { user, onboarding: authOnboarding } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const summaryQuery = useDashboardSummaryQuery();
  const summary = summaryQuery.data;

  const [dialog, setDialog] = useState<Dialog>(() =>
    (location.state as DashboardLocationState | null)?.openSetup ? 'setup' : null,
  );
  const [ruleFor, setRuleFor] = useState<RuleDestination | null>(null);

  const closeDialog = () => {
    setDialog(null);
    // Drop the route state so a refresh doesn't reopen the setup wizard.
    if (location.state) navigate(location.pathname, { replace: true, state: null });
  };

  const onboarding = toOnboardingView(summary?.onboarding ?? authOnboarding);
  // Wait for real data before nagging, so the banner doesn't flash for finished accounts.
  const showOnboarding = (summaryQuery.isSuccess || Boolean(authOnboarding)) && !isOnboardingComplete(onboarding);
  const firstName = summary?.firstName ?? user?.firstName ?? 'there';

  return (
    <AppShell fullBleed>
      <DashboardHero
        firstName={firstName}
        fallbackMessage={
          showOnboarding
            ? 'Welcome to Paysplit! Your next step is to complete onboarding and get your dedicated salary account.'
            : 'Welcome back to Paysplit. Your split rules run automatically when your salary arrives.'
        }
        onCreateWallet={() => setDialog('create-wallet')}
        onOpenAccount={() => setDialog('account')}
      />

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {showOnboarding && <OnboardingBanner onOpen={() => setDialog('onboarding')} />}

        {summaryQuery.isError && (
          <FormAlert error={summaryQuery.error} fallback="We couldn't load your dashboard summary. Please refresh to try again." />
        )}

        <SummaryCards summary={summary} isLoading={summaryQuery.isLoading} onViewAccount={() => setDialog('account')} />

        <div className="grid gap-4 rounded-[32px] border border-border-subtle bg-surface p-3 sm:p-4 xl:grid-cols-[minmax(0,1fr)_400px]">
          <div className="min-w-0 space-y-4">
            <CashFlowChart />
            <RecentActivityCard />
          </div>
          <div className="space-y-4">
            <SalaryPartitionCard summary={summary} isLoading={summaryQuery.isLoading} />
            <DashboardWalletsCard onCreateWallet={() => setDialog('create-wallet')} />
          </div>
        </div>
      </div>

      {dialog === 'account' && <AccountDetailsDialog onClose={closeDialog} onLogOut={() => setDialog('sign-out')} />}
      {dialog === 'sign-out' && <SignOutDialog onClose={closeDialog} />}
      {dialog === 'onboarding' && (
        <OnboardingChecklistDialog view={onboarding} onClose={closeDialog} onStartSetup={() => setDialog('setup')} />
      )}
      {dialog === 'setup' && <SetupWizardModal onClose={closeDialog} onComplete={closeDialog} />}
      {dialog === 'create-wallet' && (
        <WalletFormModal
          onClose={closeDialog}
          onCreated={(wallet, { createRule }) => {
            closeDialog();
            if (createRule) setRuleFor({ type: 'wallet', id: wallet.id, name: wallet.name });
          }}
        />
      )}
      {ruleFor && <SplitRuleFormModal destination={ruleFor} onClose={() => setRuleFor(null)} />}
    </AppShell>
  );
}
