import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Avatar } from '../../../components/ui/Avatar';
import { Button } from '../../../components/ui/Button';
import { CornerDialog } from '../../../components/ui/CornerDialog';
import { PaySplitLogo } from '../../../components/ui/PaySplitLogo';
import { ThemeToggleButton } from '../../../components/ui/ThemeToggle';
import { useSignOutMutation } from '../../auth/api/auth.queries';
import { useDebouncedValue } from '../../../lib/use-debounced-value';
import { cn } from '../../../lib/utils';
import { useAdminMeQuery, useAdminUsersQuery } from '../api/admin.queries';

const ADMIN_NAV_ITEMS = [
  { label: 'Overview', to: '/admin' },
  { label: 'Manage Users', to: '/admin/users' },
  { label: 'Settings', to: '/admin/settings' },
];

function isAdminNavActive(to: string, pathname: string): boolean {
  if (to === '/admin') return pathname === '/admin' || pathname.startsWith('/admin/salary-payments');
  return pathname.startsWith(to);
}

interface AdminLayoutProps {
  children: ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { data: admin } = useAdminMeQuery();
  const signOut = useSignOutMutation();

  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebouncedValue(searchQuery.trim(), 250);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const menuWrapRef = useRef<HTMLDivElement>(null);

  const { data: searchResults, isFetching: isSearching } = useAdminUsersQuery({
    page: 1,
    limit: 5,
    search: debouncedSearch || undefined,
  });

  useEffect(() => {
    if (!searchOpen && !menuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (searchOpen && !searchWrapRef.current?.contains(e.target as Node)) setSearchOpen(false);
      if (menuOpen && !menuWrapRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [searchOpen, menuOpen]);

  const handleSignOut = () => {
    signOut.mutate(undefined, {
      onSettled: () => navigate('/admin/login', { replace: true }),
    });
  };

  const initials =
    `${admin?.firstName?.[0] ?? ''}${admin?.lastName?.[0] ?? ''}`.toUpperCase() || 'PA';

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
          <Link to="/admin" aria-label="PaySplit Admin" className="flex items-center gap-2.5 rounded-lg">
            <PaySplitLogo showWordmark />
          </Link>

          <nav aria-label="Admin navigation" className="hidden h-full items-center gap-7 md:flex">
            {ADMIN_NAV_ITEMS.map((item) => {
              const active = isAdminNavActive(item.to, location.pathname);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative inline-flex h-full items-center text-sm font-medium transition-colors',
                    active ? 'text-ink' : 'text-ink-muted hover:text-ink',
                  )}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-brand animate-fade-in"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <div ref={searchWrapRef} className="relative">
              <button
                type="button"
                onClick={() => setSearchOpen((v) => !v)}
                aria-label="Search employees"
                aria-expanded={searchOpen}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle bg-surface text-ink transition-colors hover:bg-surface-subtle"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
              </button>

              {searchOpen && (
                <div className="absolute right-0 top-12 z-40 w-80 rounded-2xl border border-border-subtle bg-surface p-3 shadow-xl animate-menu-in">
                  <input
                    type="search"
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search user by name or email..."
                    className="h-9 w-full rounded-xl border border-border bg-surface-subtle px-3 text-sm text-ink placeholder:text-ink-faint focus:border-brand focus:outline-none"
                  />
                  <div className="mt-2 max-h-64 space-y-1 overflow-y-auto">
                    {!debouncedSearch ? (
                      <p className="px-2 py-3 text-center text-xs text-ink-muted">
                        Type a name or email to jump to a user
                      </p>
                    ) : isSearching ? (
                      <p className="px-2 py-3 text-center text-xs text-ink-muted">Searching...</p>
                    ) : !searchResults?.items.length ? (
                      <p className="px-2 py-3 text-center text-xs text-ink-muted">No matching users</p>
                    ) : (
                      searchResults.items.map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => {
                            setSearchOpen(false);
                            setSearchQuery('');
                            navigate(`/admin/users/${u.id}`);
                          }}
                          className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-surface-subtle"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-ink">{u.fullName}</p>
                            <p className="truncate text-xs text-ink-muted">{u.email}</p>
                          </div>
                          <span className="ml-2 shrink-0 text-xs font-medium text-brand">View</span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <ThemeToggleButton />

            <div ref={menuWrapRef} className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                className="flex h-10 items-center gap-2 rounded-xl border border-border-subtle bg-surface pl-1.5 pr-3 text-sm font-medium text-ink transition-colors hover:bg-surface-subtle"
              >
                <Avatar src={admin?.profileImageUrl} initials={initials} className="h-7 w-7 text-xs" />
                <span className="hidden sm:inline">{admin?.firstName || 'Admin'}</span>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={cn('text-ink-muted transition-transform', menuOpen && 'rotate-180')}
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-12 z-40 w-64 rounded-2xl border border-border-subtle bg-surface p-2 shadow-xl animate-menu-in"
                >
                  <div className="flex items-center gap-3 border-b border-border-subtle px-3 py-3">
                    <Avatar src={admin?.profileImageUrl} initials={initials} className="h-10 w-10 text-sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">
                        {admin?.fullName ?? 'PaySplit Admin'}
                      </p>
                      <p className="truncate text-xs text-ink-muted">{admin?.email ?? ''}</p>
                    </div>
                  </div>

                  <div className="mt-1 space-y-0.5">
                    <Link
                      role="menuitem"
                      to="/admin/settings"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink transition-colors hover:bg-surface-subtle"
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
                        className="text-ink-muted"
                        aria-hidden="true"
                      >
                        <circle cx="12" cy="8" r="4" />
                        <path d="M20 21a8 8 0 0 0-16 0" />
                      </svg>
                      Profile
                    </Link>

                    <button
                      role="menuitem"
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setConfirmSignOut(true);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-ink transition-colors hover:bg-surface-subtle"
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
                        className="text-ink-muted"
                        aria-hidden="true"
                      >
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                        <polyline points="16 17 21 12 16 7" />
                        <line x1="21" x2="9" y1="12" y2="12" />
                      </svg>
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <nav
          aria-label="Admin mobile navigation"
          className="flex gap-6 overflow-x-auto border-t border-border-subtle px-4 md:hidden"
        >
          {ADMIN_NAV_ITEMS.map((item) => {
            const active = isAdminNavActive(item.to, location.pathname);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'shrink-0 border-b-2 py-3 text-sm font-medium',
                  active ? 'border-brand text-ink' : 'border-transparent text-ink-muted',
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto max-w-7xl animate-page-in px-4 py-6 outline-none sm:px-6 lg:px-8"
      >
        {children}
      </main>

      {confirmSignOut && (
        <CornerDialog
          label="Sign out of PaySplit Admin?"
          onClose={() => setConfirmSignOut(false)}
          isBusy={signOut.isPending}
        >
          <div className="px-5 pb-5 pt-5">
            <h2 className="text-base font-semibold text-ink">Sign out of PaySplit Admin?</h2>
            <p className="mt-1 text-sm text-ink-secondary">
              You will need to sign in again to access the admin portal.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 border-t border-border-subtle px-5 py-4">
            <Button
              variant="secondary"
              className="h-11 text-sm"
              onClick={() => setConfirmSignOut(false)}
              disabled={signOut.isPending}
            >
              Cancel
            </Button>
            <Button className="h-11 text-sm" isLoading={signOut.isPending} onClick={handleSignOut}>
              Sign out
            </Button>
          </div>
        </CornerDialog>
      )}
    </div>
  );
}
