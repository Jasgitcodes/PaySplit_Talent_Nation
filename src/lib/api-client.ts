import axios from 'axios';
import { toApiError } from './api-error';
import { tokenStorage } from './token-storage';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 15000,
  headers: { Accept: 'application/json' },
});

let onSessionExpired: (() => void) | null = null;

/** Registered by AuthProvider: called when the stored access token is rejected with a 401. */
export function setSessionExpiredHandler(handler: (() => void) | null): void {
  onSessionExpired = handler;
}

const bearer = (token: string) => `Bearer ${token}`;

apiClient.interceptors.request.use((config) => {
  // Requests that pass their own Authorization header (e.g. the signup setup token) keep it.
  if (!config.headers.Authorization) {
    const token = tokenStorage.getAccessToken();
    if (token) config.headers.Authorization = bearer(token);
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const apiError = toApiError(error);

    // Only treat a 401 as "session expired" when the request was sent with the stored
    // access token. Login, verify-code etc. also return 401 for wrong credentials, and so does
    // change-password for a wrong current password (sent with the token, but not an expiry).
    if (apiError.status === 401 && apiError.code !== 'INVALID_CURRENT_PASSWORD' && axios.isAxiosError(error)) {
      const token = tokenStorage.getAccessToken();
      const sentAuth = error.config?.headers?.Authorization;
      if (token && sentAuth === bearer(token)) {
        onSessionExpired?.();
      }
    }

    return Promise.reject(apiError);
  },
);
