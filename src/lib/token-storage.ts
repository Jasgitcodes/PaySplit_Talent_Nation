const ACCESS_TOKEN_KEY = 'paysplit_access_token';
const SETUP_TOKEN_KEY = 'paysplit_setup_token';
const PENDING_SIGNUP_KEY = 'paysplit_pending_signup';

export interface PendingSignup {
  email: string;
  firstName?: string;
}

/**
 * Access token: localStorage when "Remember for 30 days" is ticked, otherwise sessionStorage.
 * Setup token and pending signup only live for the tab's signup flow.
 */
export const tokenStorage = {
  getAccessToken(): string | null {
    return localStorage.getItem(ACCESS_TOKEN_KEY) ?? sessionStorage.getItem(ACCESS_TOKEN_KEY);
  },
  setAccessToken(token: string, rememberMe: boolean): void {
    this.clearAccessToken();
    (rememberMe ? localStorage : sessionStorage).setItem(ACCESS_TOKEN_KEY, token);
  },
  /** Swaps in a new token (e.g. after a password change), keeping the "remember me" choice. */
  replaceAccessToken(token: string): void {
    this.setAccessToken(token, localStorage.getItem(ACCESS_TOKEN_KEY) !== null);
  },
  clearAccessToken(): void {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  },

  getSetupToken(): string | null {
    return sessionStorage.getItem(SETUP_TOKEN_KEY);
  },
  setSetupToken(token: string): void {
    sessionStorage.setItem(SETUP_TOKEN_KEY, token);
  },
  clearSetupToken(): void {
    sessionStorage.removeItem(SETUP_TOKEN_KEY);
  },

  getPendingSignup(): PendingSignup | null {
    const raw = sessionStorage.getItem(PENDING_SIGNUP_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as PendingSignup;
    } catch {
      return null;
    }
  },
  setPendingSignup(data: PendingSignup): void {
    sessionStorage.setItem(PENDING_SIGNUP_KEY, JSON.stringify(data));
  },
  clearPendingSignup(): void {
    sessionStorage.removeItem(PENDING_SIGNUP_KEY);
  },

  clearAll(): void {
    this.clearAccessToken();
    this.clearSetupToken();
    this.clearPendingSignup();
  },
};
