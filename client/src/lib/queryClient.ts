// TanStack Query settings: data stays fresh for 30 seconds and refreshes when the tab gets focus
// (architecture document 13.2).
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: true,
      retry: 1,
    },
  },
});
