// Delete an event (DELETE /api/events/:id, 204), then go to the events list. The order matters: the page moves
// first and waits for the move to finish, and only then is the event's cache entry dropped and the list and
// dashboard read again. Refreshing first would ask for the deleted event while its page is still open, and
// "Event not found" would flash before the move.
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { deleteEvent } from '../api';
import { eventQueryKey } from './useEvent';
import { refreshEventData } from './useEvents';

export function useDeleteEvent() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: (id: string) => deleteEvent(id),
    onSuccess: async (_answer, id) => {
      await navigate('/app/events', { replace: true });
      queryClient.removeQueries({ queryKey: eventQueryKey(id), exact: true });
      refreshEventData(queryClient);
    },
  });
}
