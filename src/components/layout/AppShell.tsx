import { useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { PaySplitLogo } from '../ui/PaySplitLogo';
import { Button } from '../ui/Button';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { cn } from '../../lib/utils';

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/app' },
  { label: 'Transactions', to: '/app/transactions' },
  { label: 'My Wallet', to: '/app/wallets' },
  { label: 'Split Rules', to: '/app/split-rules' },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showSignOutModal, setShowSignOutModal] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleConfirmSignOut = async () => {
    setIsSigningOut(true);
    await signOut();
    setIsSigningOut(false);
    setShowSignOutModal(false);
    navigate('/login', { replace: true });
  };

  const initials = `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`.toUpperCase() || 'U';

  return (
    <div className="min-h-screen bg-[#FCFCFD] text-[#101828]">
      <header className="sticky top-0 z-30 border-b border-[#EAECF0] bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/app" className="flex items-center gap-2.5">
            <PaySplitLogo variant="brand" />
            <span className="text-lg font-semibold tracking-tight text-[#101828]">
              Paysplit
            </span>
          </Link>

          <nav className="hidden md:flex h-full items-center gap-7">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.to === '/app'
                  ? location.pathname === '/app' || location.pathname.startsWith('/app/kyc')
                  : location.pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    'relative inline-flex h-full items-center text-sm font-medium transition-colors',
                    isActive
                      ? 'text-[#101828]'
                      : 'text-[#667085] hover:text-[#101828]',
                  )}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#26A4FF] rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              aria-label="Notifications"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAECF0] bg-white text-[#475467] hover:bg-[#F9FAFB]"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
            </button>

            <button
              type="button"
              aria-label="Search"
              className="hidden sm:flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAECF0] bg-white text-[#475467] hover:bg-[#F9FAFB]"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-xl border border-[#EAECF0] bg-white px-2.5 py-1.5 text-sm font-medium text-[#101828] hover:bg-[#F9FAFB]"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#26A4FF]/15 text-xs font-semibold text-[#26A4FF]">
                  {initials}
                </span>
                <span className="hidden sm:inline">{user?.firstName ?? 'Account'}</span>
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-xl border border-[#EAECF0] bg-white p-1.5 shadow-lg">
                  <div className="px-3 py-2 border-b border-[#EAECF0]">
                    <p className="text-xs font-semibold text-[#101828] truncate">
                      {user?.firstName} {user?.lastName}
                    </p>
                    <p className="text-xs text-[#667085] truncate">{user?.email}</p>
                  </div>
                  <Link
                    to="/app/kyc"
                    onClick={() => setMenuOpen(false)}
                    className="mt-1 block rounded-lg px-3 py-2 text-sm text-[#344054] hover:bg-[#F9FAFB]"
                  >
                    Complete KYC
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setShowSignOutModal(true);
                    }}
                    className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-[#D92D20] hover:bg-[#FEF3F2]"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>

      {showSignOutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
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
