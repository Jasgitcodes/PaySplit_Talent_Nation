import { useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Avatar } from '../ui/Avatar';
import { PaySplitLogo } from '../ui/PaySplitLogo';
import { ThemeToggleButton } from '../ui/ThemeToggle';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { SignOutDialog } from '../../features/auth/components/SignOutDialog';
import { AccountDetailsDialog } from '../../features/salary-account/components/AccountDetailsDialog';
import { NotificationsMenu } from '../../features/notifications/components/NotificationsMenu';
import { cn } from '../../lib/utils';

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/app' },
  { label: 'Transactions', to: '/app/transactions' },
  { label: 'Destination', to: '/app/destinations' },
  { label: 'Split Rules', to: '/app/split-rules' },
];

interface AppShellProps {
  children: ReactNode;
  /** Render children edge to edge (the dashboard's dark hero); pages then handle their own width. */
  fullBleed?: boolean;
}

const isNavActive = (to: string, pathname: string) =>
  to === '/app' ? pathname === '/app' || pathname.startsWith('/app/kyc') : pathname.startsWith(to);

export function AppShell({ children, fullBleed = false }: AppShellProps) {
  const { user } = useAuth();
  const location = useLocation();
  const [dialog, setDialog] = useState<'account' | 'sign-out' | null>(null);

  const initials = `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`.toUpperCase() || 'U';
  const iconButton =
    'flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle bg-surface text-ink hover:bg-surface-subtle transition-colors';

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-lg bg-surface px-4 py-2 text-sm font-semibold text-ink shadow-lg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-30 border-b border-border-subtle bg-surface">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-[72px] sm:px-6 lg:px-8">
          <Link to="/app" aria-label="PaySplit dashboard" className="flex items-center gap-2.5 rounded-lg">
            <PaySplitLogo showWordmark />
          </Link>

          <nav aria-label="Main" className="hidden md:flex h-full items-center gap-7">
            {NAV_ITEMS.map((item) => {
              const isActive = isNavActive(item.to, location.pathname);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'relative inline-flex h-full items-center text-sm font-medium transition-colors',
                    isActive
                      ? 'text-ink'
                      : 'text-ink-muted hover:text-ink',
                  )}
                >
                  {item.label}
                  {isActive && (
                    <span aria-hidden="true" className="absolute bottom-0 left-0 right-0 h-0.5 animate-fade-in bg-brand rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <Link to="/app/transactions" aria-label="Search transactions" className={iconButton}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            </Link>

            <ThemeToggleButton />

            <NotificationsMenu onOpenAccount={() => setDialog('account')} />

            <button
              type="button"
              onClick={() => setDialog('account')}
              aria-haspopup="dialog"
              aria-label={`Account: ${user?.firstName ?? 'your account'}`}
              className="flex h-10 items-center gap-2 rounded-xl border border-border-subtle bg-surface pl-1.5 pr-3 text-sm font-medium text-ink hover:bg-surface-subtle transition-colors"
            >
              <Avatar src={user?.profileImageUrl} initials={initials} className="h-7 w-7 text-xs" />
              <span className="hidden sm:inline">{user?.firstName ?? 'Account'}</span>
            </button>
          </div>
        </div>

        {/* Below md the centre nav is hidden: show it as a scrollable strip. */}
        <nav className="flex gap-6 overflow-x-auto border-t border-border-subtle px-4 md:hidden" aria-label="Main mobile">
          {NAV_ITEMS.map((item) => {
            const isActive = isNavActive(item.to, location.pathname);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'shrink-0 border-b-2 py-3 text-sm font-medium',
                  isActive ? 'border-brand text-ink' : 'border-transparent text-ink-muted',
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      {fullBleed ? (
        <main id="main-content" tabIndex={-1} className="animate-page-in outline-none">
          {children}
        </main>
      ) : (
        <main id="main-content" tabIndex={-1} className="mx-auto max-w-7xl animate-page-in px-4 py-6 outline-none sm:px-6 lg:px-8">
          {children}
        </main>
      )}

      {dialog === 'account' && (
        <AccountDetailsDialog onClose={() => setDialog(null)} onLogOut={() => setDialog('sign-out')} />
      )}
      {dialog === 'sign-out' && <SignOutDialog onClose={() => setDialog(null)} />}
    </div>
  );
}
