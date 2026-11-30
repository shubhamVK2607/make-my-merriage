// Sign up. On success the answer becomes the cached `Me`, so the app knows who is logged in at once.
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ME_QUERY_KEY } from '@/lib/queryClient';
import { signup } from '../api';

export function useSignup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: signup,
    onSuccess: (me) => queryClient.setQueryData(ME_QUERY_KEY, me),
  });
}
