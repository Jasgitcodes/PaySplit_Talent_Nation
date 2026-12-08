import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { RouteFallback } from '../../../app/RootLayout';
import { SessionErrorScreen } from '../../../app/ErrorPages';
import { useIdleLogout } from '../hooks/useIdleLogout';

/** Where /login sends the user back to after signing in. */
export interface LoginLocationState {
  from?: string;
}

const homeFor = (role?: string) => (role === 'admin' ? '/admin' : '/app');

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
    return <Navigate to="/login" replace state={state} />;
  }
  return <SignedInOutlet />;
}

/** Only admins; everyone else is sent to their own home. Nest inside ProtectedRoute. */
export function AdminRoute() {
  const { user } = useAuth();
  if (user?.role !== 'admin') return <Navigate to={homeFor(user?.role)} replace />;
  return <Outlet />;
}

export function GuestRoute() {
  const { isAuthenticated, isLoading, user } = useAuth();
  // A failed session check (offline, 5xx) still lets guest pages such as /login render.
  if (isLoading) return <RouteFallback />;
  if (isAuthenticated) return <Navigate to={homeFor(user?.role)} replace />;
  return <Outlet />;
}
