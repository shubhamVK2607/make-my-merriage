// The full wedding (`GET /api/wedding`), only when the logged-in user has a real wedding. The
// development-only fake wedding has no record on the server, so it is never asked for.
import { useQuery } from '@tanstack/react-query';
import { useMe } from '@/features/auth/hooks/useMe';
import { getWedding } from '../api';

export const WEDDING_QUERY_KEY = ['wedding'] as const;

export function useWeddingDetails() {
  const { data: me } = useMe();
  return useQuery({
    queryKey: WEDDING_QUERY_KEY,
    queryFn: getWedding,
    enabled: Boolean(me?.wedding),
  });
}
