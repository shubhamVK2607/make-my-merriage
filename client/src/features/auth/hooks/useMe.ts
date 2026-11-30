// "Who is logged in": `Me`, or `null` when logged out. Asked once and shared by every screen.
import { useQuery } from '@tanstack/react-query';
import { ME_QUERY_KEY } from '@/lib/queryClient';
import { getMe } from '../api';

export function useMe() {
  return useQuery({ queryKey: ME_QUERY_KEY, queryFn: getMe });
}
