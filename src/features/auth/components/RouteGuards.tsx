import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { RouteFallback } from '../../../app/RootLayout';
import { SessionErrorScreen } from '../../../app/ErrorPages';
import { useIdleLogout } from '../hooks/useIdleLogout';
import { isAdminRole } from '../utils/role';

/** Where /login sends the user back to after signing in. */
export interface LoginLocationState {
  from?: string;
}

const homeFor = (role?: string) => (isAdminRole(role) ? '/admin' : '/app');

function SignedInOutlet() {
  useIdleLogout();
  return <Outlet />;
}

export function ProtectedRoute() {
  const { isAuthenticated, isLoading, sessionError, retrySession, isRetryingSession } = useAuth();
  const location = useLocation();

  if (isLoading) return <RouteFallback />;
  if (sessionError) return <SessionErrorScreen onRetry={retrySession} isRetrying={isRetryingSession} />;
  if (!isAuthenticated) {
    const state: LoginLocationState = { from: `${location.pathname}${location.search}` };
    const loginPath = location.pathname.startsWith('/admin') ? '/admin/login' : '/login';
    return <Navigate to={loginPath} replace state={state} />;
  }
  return <SignedInOutlet />;
}

/** Only admins; everyone else is sent to their own home. Nest inside ProtectedRoute. */
export function AdminRoute() {
  const { user } = useAuth();
  if (!isAdminRole(user?.role)) return <Navigate to={homeFor(user?.role)} replace />;
  return <Outlet />;
}

export function GuestRoute() {
  const { isAuthenticated, isLoading, user } = useAuth();
  // A failed session check (offline, 5xx) still lets guest pages such as /login render.
  if (isLoading) return <RouteFallback />;
  if (isAuthenticated) return <Navigate to={homeFor(user?.role)} replace />;
  return <Outlet />;
}

/** Allows guests and non-admin users to reach /admin/login; signed-in admins go straight to /admin. */
export function AdminGuestRoute() {
  const { isAuthenticated, isLoading, user } = useAuth();
  if (isLoading) return <RouteFallback />;
  if (isAuthenticated && isAdminRole(user?.role)) return <Navigate to="/admin" replace />;
  return <Outlet />;
}
