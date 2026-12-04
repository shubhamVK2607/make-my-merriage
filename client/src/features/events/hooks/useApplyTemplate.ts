// Add the Mithila events (POST /api/events/template/mithila). The server skips the ones already in the
// wedding, and adds nothing when the rest would pass the limit (LIMIT_REACHED).
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { applyMithilaTemplate } from '../api';
import { refreshEventData } from './useEvents';

export function useApplyTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: applyMithilaTemplate,
    onSuccess: () => refreshEventData(queryClient),
  });
}
