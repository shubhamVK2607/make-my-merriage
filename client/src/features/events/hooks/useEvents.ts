// Every event of the wedding, in date and time order (the server sorts). The key `['events']` is also the
// start of each event's own key (`['events', id]`), so clearing it refreshes both.
import type { QueryClient } from '@tanstack/react-query';
import { useQuery } from '@tanstack/react-query';
import { DASHBOARD_QUERY_KEY } from '@/features/dashboard/hooks/useDashboard';
import { listEvents } from '../api';

export const EVENTS_QUERY_KEY = ['events'] as const;

export function useEvents() {
  return useQuery({ queryKey: EVENTS_QUERY_KEY, queryFn: listEvents });
}

/** After any event change: the list (and every event) and the dashboard are read again. */
export function refreshEventData(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: EVENTS_QUERY_KEY });
  void queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEY });
}
