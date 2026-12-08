import { createContext } from 'react';
import type { AuthSessionResponse, AuthUser, OnboardingStatus } from '../types/auth.types';

export interface AuthContextValue {
  user: AuthUser | null;
  onboarding: OnboardingStatus | null;
  isAuthenticated: boolean;
  /** True while a stored token is being checked against /auth/me. */
  isLoading: boolean;
  /** True when a stored token couldn't be checked (offline, 5xx): the session is kept, not dropped. */
  sessionError: boolean;
  isRetryingSession: boolean;
  retrySession: () => void;
  /** Stores the token and seeds the `me` query with the session's user. */
  setSession: (session: AuthSessionResponse, rememberMe: boolean) => void;
  /** Drops the token and every cached query (no API call). */
  clearSession: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
