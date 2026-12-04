// Duplicate an event (POST /api/events/:id/duplicate): the copy ("Haldi (copy)") has every detail and the
// schedule, and its own album. The copy goes into the cache, and the page opens it, ready to be edited.
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { duplicateEvent } from '../api';
import { eventQueryKey } from './useEvent';
import { refreshEventData } from './useEvents';

export function useDuplicateEvent() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: (id: string) => duplicateEvent(id),
    onSuccess: async (copy) => {
      queryClient.setQueryData(eventQueryKey(copy.id), copy);
      refreshEventData(queryClient);
      await navigate(`/app/events/${copy.id}`);
    },
  });
}
