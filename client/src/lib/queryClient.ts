// TanStack Query settings: data stays fresh for 30 seconds and refreshes when the tab gets focus
// (architecture document 13.2). Any call that answers NOT_LOGGED_IN marks the user as logged out
// (plan auth.md 2.3), so the login guard can send them to the Log in screen.
import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { ApiError } from './apiFetch';

/** The cache key for "who is logged in" (`Me`, or `null` when logged out). */
export const ME_QUERY_KEY = ['me'] as const;

function onApiError(error: unknown) {
  // Only NOT_LOGGED_IN. INVALID_CREDENTIALS is also a 401, but it means "wrong password", not "logged out".
  if (error instanceof ApiError && error.code === 'NOT_LOGGED_IN') {
    queryClient.setQueryData(ME_QUERY_KEY, null);
  }
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: onApiError }),
  mutationCache: new MutationCache({ onError: onApiError }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: true,
      retry: 1,
    },
  },
});
