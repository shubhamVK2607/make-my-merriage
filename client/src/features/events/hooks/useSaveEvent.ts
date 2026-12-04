// Save an event: create (no id) or update (with id, only the changed fields). On success the list and the
// dashboard are refreshed; an updated event is also put in its own cache entry at once.
import type { EventInput, UpdateEventInput } from '@mmm/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createEvent, updateEvent } from '../api';
import { EVENTS_QUERY_KEY, refreshEventData } from './useEvents';

export type SaveEventArgs = { input: EventInput } | { id: string; input: UpdateEventInput };

export function useSaveEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (args: SaveEventArgs) =>
      'id' in args ? updateEvent(args.id, args.input) : createEvent(args.input),
    onSuccess: (event) => {
      queryClient.setQueryData([...EVENTS_QUERY_KEY, event.id], event);
      refreshEventData(queryClient);
    },
  });
}
