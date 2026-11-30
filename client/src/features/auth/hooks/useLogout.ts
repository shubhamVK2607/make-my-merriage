// Log out: end the session, forget every cached answer (so the next person on this device sees nothing
// from the last one), then open Log in (plan auth.md 2.3).
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { LOGIN_PATH } from '@/features/landing/links';
import { logout } from '../api';

export function useLogout() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      // Clear first, in the same step as the move, so the Log in screen asks the server again
      // instead of seeing the old user and sending them back into the app.
      queryClient.clear();
      void navigate(LOGIN_PATH, { replace: true });
    },
  });
}
