import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { gooeyToast } from 'goey-toast';
import { ApiError, getErrorMessage } from './api-error';

/**
 * Feedback is declared per mutation with `meta` and shown here, so hooks never import the
 * toast library and every success gets the same treatment:
 *
 *   useMutation({ mutationFn, meta: { successMessage: 'Wallet created' } })
 *
 * Errors are shown inline by forms (FormAlert). Set `errorToast` only for background actions
 * with no form to show them in (e.g. marking notifications read).
 */
export interface PaySplitMutationMeta extends Record<string, unknown> {
  successMessage?: string | ((data: unknown, variables: unknown) => string | null);
  errorToast?: boolean | string;
}

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: PaySplitMutationMeta;
  }
}

/** Retry once for network/5xx failures; never retry 4xx, which won't change on a retry. */
function shouldRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false;
  return failureCount < 1;
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    // First loads show their own error state; a failed background refresh of data that is
    // already on screen would otherwise go unnoticed while the page shows stale numbers.
    onError: (error, query) => {
      if (query.state.data === undefined) return;
      if (error instanceof ApiError && error.status === 401) return;
      gooeyToast.error("Couldn't refresh your latest data. Showing what we loaded earlier.", {
        id: 'background-refresh-error',
        description: getErrorMessage(error),
      });
    },
  }),
  mutationCache: new MutationCache({
    onSuccess: (data, variables, _context, mutation) => {
      const { successMessage } = mutation.meta ?? {};
      const message = typeof successMessage === 'function' ? successMessage(data, variables) : successMessage;
      if (message) gooeyToast.success(message);
    },
    onError: (error, _variables, _context, mutation) => {
      const { errorToast } = mutation.meta ?? {};
      if (!errorToast) return;
      gooeyToast.error(getErrorMessage(error, typeof errorToast === 'string' ? errorToast : undefined));
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,
      retry: shouldRetry,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: false,
    },
  },
});
