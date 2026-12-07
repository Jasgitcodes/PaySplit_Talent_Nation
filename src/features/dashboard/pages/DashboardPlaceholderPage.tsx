import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/hooks/useAuth';
import { Button } from '../../../components/ui/Button';
import { PaySplitLogo } from '../../../components/ui/PaySplitLogo';

export function DashboardPlaceholderPage() {
  const { user, onboarding, signOut } = useAuth();
  const navigate = useNavigate();
  const [showSignOutModal, setShowSignOutModal] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleConfirmSignOut = async () => {
    setIsSigningOut(true);
    await signOut();
    setIsSigningOut(false);
    setShowSignOutModal(false);
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      <header className="border-b border-[#EAECF0] bg-white px-6 py-4 flex items-center justify-between">
        <PaySplitLogo variant="dark" showWordmark />
        <div className="flex items-center gap-4">
          <span className="text-sm text-[#475467]">
            {user?.firstName} {user?.lastName} ({user?.email})
          </span>
          <Button
            variant="secondary"
            className="h-9 px-3.5 text-sm"
            onClick={() => setShowSignOutModal(true)}
          >
            Sign out
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl p-6 sm:p-8 space-y-6">
        <div className="rounded-2xl border border-[#EAECF0] bg-white p-6">
          <h1 className="text-xl font-semibold text-[#101828]">
            Welcome, {user?.firstName ?? 'User'}
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            Authentication is active. Drop the Dashboard / KYC Figma layers next to build out this workspace.
          </p>
          {onboarding && (
            <pre className="mt-4 overflow-x-auto rounded-xl bg-[#F2F4F7] p-4 text-xs text-[#344054]">
              {JSON.stringify(onboarding, null, 2)}
            </pre>
          )}
        </div>
      </main>

      {showSignOutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl border border-[#EAECF0]">
            <h2 className="text-lg font-semibold text-[#101828]">Sign out of Paysplit?</h2>
            <p className="mt-1.5 text-sm text-[#667085]">
              You will need to sign back in to access your salary account and split rules.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <Button
                variant="secondary"
                className="h-10 px-4 text-sm"
                onClick={() => setShowSignOutModal(false)}
                disabled={isSigningOut}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                className="h-10 px-4 text-sm bg-[#D92D20] hover:bg-[#B42318]"
                isLoading={isSigningOut}
                onClick={handleConfirmSignOut}
              >
                Sign out
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
