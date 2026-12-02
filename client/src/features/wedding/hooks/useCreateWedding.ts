// Create the wedding (plan setup.md 2.5 and risk 1). The order on success matters:
// 1. put the new wedding in the `['wedding']` cache (nothing on the setup page watches it),
// 2. open the success screen and wait until the move has finished,
// 3. only then put the wedding into "who is logged in", and ask the server again in the background.
// If "who is logged in" changed while still on /app/setup, RequireNoWedding would send the user to /app
// and they would never see the success screen.
import type { Me } from '@mmm/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { ME_QUERY_KEY } from '@/lib/queryClient';
import { createWedding } from '../api';
import { WEDDING_QUERY_KEY } from './useWeddingDetails';

export const SETUP_DONE_PATH = '/app/setup/done';

export function useCreateWedding() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: createWedding,
    onSuccess: async (wedding) => {
      queryClient.setQueryData(WEDDING_QUERY_KEY, wedding);
      await navigate(SETUP_DONE_PATH, { replace: true });
      queryClient.setQueryData<Me | null>(ME_QUERY_KEY, (me) =>
        me
          ? {
              ...me,
              wedding: {
                id: wedding.id,
                slug: wedding.slug,
                role: 'owner',
                brideName: wedding.brideName,
                groomName: wedding.groomName,
              },
            }
          : me,
      );
      void queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY });
    },
  });
}
