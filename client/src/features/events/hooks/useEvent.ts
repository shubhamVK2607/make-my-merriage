// One event (`['events', id]`) for its detail page. It is read again every 30 seconds and when the tab gets
// focus (API 16.2), so a schedule changed by someone else shows up. "Not found" (also a malformed id, which the
// server answers with BAD_REQUEST) is not asked again: the page shows "Event not found" at once.
import { useQuery } from '@tanstack/react-query';
import { ApiError } from '@/lib/apiFetch';
import { getEvent } from '../api';
import { EVENTS_QUERY_KEY } from './useEvents';

const REFRESH_MS = 30_000;

export const eventQueryKey = (id: string) => [...EVENTS_QUERY_KEY, id] as const;

/** True when the event does not exist for this wedding, or the address holds no real id. */
export function isEventNotFound(error: unknown): boolean {
  return error instanceof ApiError && (error.code === 'NOT_FOUND' || error.code === 'BAD_REQUEST');
}

export function useEvent(id: string) {
  return useQuery({
    queryKey: eventQueryKey(id),
    queryFn: () => getEvent(id),
    refetchInterval: REFRESH_MS,
    refetchOnWindowFocus: true,
    retry: (failures, error) => !isEventNotFound(error) && failures < 1,
  });
}
