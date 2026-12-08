import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { setSessionExpiredHandler } from '../../../lib/api-client';
import { tokenStorage } from '../../../lib/token-storage';
import { authKeys, useMeQuery } from '../api/auth.queries';
import { AuthContext, type AuthContextValue } from './auth-context';
import type { AuthSessionResponse, MeResponse } from '../types/auth.types';

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [hasToken, setHasToken] = useState(() => Boolean(tokenStorage.getAccessToken()));

  const meQuery = useMeQuery(hasToken);

  const setSession = useCallback(
    (session: AuthSessionResponse, rememberMe: boolean) => {
      tokenStorage.setAccessToken(session.accessToken, rememberMe);
      tokenStorage.clearSetupToken();
      tokenStorage.clearPendingSignup();
      queryClient.setQueryData<MeResponse>(authKeys.me(), {
        user: session.user,
        onboarding: session.onboarding,
      });
      setHasToken(true);
    },
    [queryClient],
  );

  const clearSession = useCallback(() => {
    tokenStorage.clearAll();
    queryClient.clear();
    setHasToken(false);
  }, [queryClient]);

  // Any authenticated request that comes back 401 ends the session; route guards redirect to /login.
  useEffect(() => {
    setSessionExpiredHandler(clearSession);
    return () => setSessionExpiredHandler(null);
  }, [clearSession]);

  const me = hasToken ? meQuery.data : undefined;
  // A 401 already ended the session via the interceptor; anything else (offline, 5xx) keeps the
  // token so the user can retry instead of being bounced to /login.
  const sessionError = hasToken && !me && meQuery.isError;
  const { refetch } = meQuery;
  const retrySession = useCallback(() => void refetch(), [refetch]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: me?.user ?? null,
      onboarding: me?.onboarding ?? null,
      isAuthenticated: Boolean(me?.user),
      isLoading: hasToken && meQuery.isPending,
      sessionError,
      isRetryingSession: meQuery.isFetching,
      retrySession,
      setSession,
      clearSession,
    }),
    [me, hasToken, meQuery.isPending, meQuery.isFetching, sessionError, retrySession, setSession, clearSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
