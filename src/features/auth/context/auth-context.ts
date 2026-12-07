import { createContext } from 'react';
import type { AuthSessionResponse, AuthUser, OnboardingStatus } from '../types/auth.types';

export interface AuthContextValue {
  user: AuthUser | null;
  onboarding: OnboardingStatus | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setSession: (session: AuthSessionResponse, rememberMe?: boolean) => void;
  clearSession: () => void;
  refreshMe: () => Promise<void>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
