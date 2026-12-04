// Save the whole schedule of an event (PUT /api/events/:id/schedule). Every add, edit or delete of an item sends
// the full list. The answer (the event, schedule in time order) goes straight into the event's cache entry.
import type { ScheduleItemInput } from '@mmm/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { replaceSchedule } from '../api';
import { eventQueryKey } from './useEvent';
import { refreshEventData } from './useEvents';

export function useSaveSchedule(eventId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (items: ScheduleItemInput[]) => replaceSchedule(eventId, items),
    onSuccess: (event) => {
      queryClient.setQueryData(eventQueryKey(event.id), event);
      refreshEventData(queryClient);
    },
  });
}
