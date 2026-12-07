import axios from 'axios';

const ACCESS_TOKEN_KEY = 'paysplit_access_token';
const SETUP_TOKEN_KEY = 'paysplit_setup_token';
const PENDING_SIGNUP_KEY = 'paysplit_pending_signup';

export const tokenStorage = {
  getAccessToken(): string | null {
    return localStorage.getItem(ACCESS_TOKEN_KEY) ?? sessionStorage.getItem(ACCESS_TOKEN_KEY);
  },
  setAccessToken(token: string, rememberMe = true): void {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    if (rememberMe) {
      localStorage.setItem(ACCESS_TOKEN_KEY, token);
    } else {
      sessionStorage.setItem(ACCESS_TOKEN_KEY, token);
    }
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
  getPendingSignup(): { email: string; firstName?: string } | null {
    const raw = sessionStorage.getItem(PENDING_SIGNUP_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as { email: string; firstName?: string };
    } catch {
      return null;
    }
  },
  setPendingSignup(data: { email: string; firstName?: string }): void {
    sessionStorage.setItem(PENDING_SIGNUP_KEY, JSON.stringify(data));
  },
  clearPendingSignup(): void {
    sessionStorage.removeItem(PENDING_SIGNUP_KEY);
  },
};

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const hasExplicitAuth = Boolean(config.headers?.Authorization);
  if (!hasExplicitAuth) {
    const token = tokenStorage.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export function getApiErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string | string[]; error?: string; code?: string }
      | undefined;
    const rawMessage =
      Array.isArray(data?.message) && data.message.length > 0
        ? data.message[0]
        : typeof data?.message === 'string' && data.message.trim().length > 0
          ? data.message
          : typeof data?.error === 'string' && data.error.trim().length > 0
            ? data.error
            : null;

    if (rawMessage) {
      if (data?.code && !rawMessage.includes(data.code)) {
        return `${rawMessage} (${data.code})`;
      }
      return rawMessage;
    }
    if (error.code === 'ECONNABORTED') {
      return 'Request timed out. Please check your connection and try again.';
    }
    if (!error.response) {
      return 'Unable to reach PaySplit servers. Please check your internet connection.';
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}
