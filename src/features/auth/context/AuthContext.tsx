import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { tokenStorage } from '../../../lib/api-client';
import { authApi } from '../api/auth.api';
import { AuthContext, type AuthContextValue } from './auth-context';
import type { AuthSessionResponse, AuthUser, OnboardingStatus } from '../types/auth.types';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [onboarding, setOnboarding] = useState<OnboardingStatus | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(() => Boolean(tokenStorage.getAccessToken()));

  const clearSession = useCallback(() => {
    tokenStorage.clearAccessToken();
    tokenStorage.clearSetupToken();
    tokenStorage.clearPendingSignup();
    setUser(null);
    setOnboarding(null);
  }, []);

  const setSession = useCallback((session: AuthSessionResponse, rememberMe = true) => {
    tokenStorage.setAccessToken(session.accessToken, rememberMe);
    setUser(session.user);
    setOnboarding(session.onboarding ?? null);
  }, []);

  const refreshMe = useCallback(async () => {
    const token = tokenStorage.getAccessToken();
    if (!token) {
      setUser(null);
      setOnboarding(null);
      setIsLoading(false);
      return;
    }
    try {
      const data = await authApi.getMe();
      setUser(data.user);
      setOnboarding(data.onboarding ?? null);
    } catch {
      clearSession();
    } finally {
      setIsLoading(false);
    }
  }, [clearSession]);

  const signOut = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Clear local session even if logout endpoint fails or token already expired
    } finally {
      clearSession();
    }
  }, [clearSession]);

  useEffect(() => {
    const token = tokenStorage.getAccessToken();
    if (!token) return;

    let cancelled = false;
    authApi
      .getMe()
      .then((data) => {
        if (cancelled) return;
        setUser(data.user);
        setOnboarding(data.onboarding ?? null);
      })
      .catch(() => {
        if (cancelled) return;
        clearSession();
      })
      .finally(() => {
        if (cancelled) return;
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [clearSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      onboarding,
      isAuthenticated: Boolean(user),
      isLoading,
      setSession,
      clearSession,
      refreshMe,
      signOut,
    }),
    [user, onboarding, isLoading, setSession, clearSession, refreshMe, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
