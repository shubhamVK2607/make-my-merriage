// The dashboard answer. Screens only ever read this hook, so swapping the dummy data for the real
// endpoint later changes nothing on screen (plan dashboard.md section 3).
//
// Until GET /api/dashboard exists, the header part (`wedding`) comes from the real wedding when the user
// has one (plan setup.md 2.7): names, date and city from GET /api/wedding, and the days left worked out
// here in India time. Everything else is still dummy data. With the development-only fake wedding there is
// no real wedding, so the whole answer stays dummy. Delete this merge when GET /api/dashboard is built.
import { useMemo } from 'react';
import type { Dashboard } from '@mmm/shared';
import { useQuery } from '@tanstack/react-query';
import { useMe } from '@/features/auth/hooks/useMe';
import { useWeddingDetails } from '@/features/wedding/hooks/useWeddingDetails';
import { weddingCountdown } from '@/lib/format';
import { getDashboard } from '../api';

export const DASHBOARD_QUERY_KEY = ['dashboard'] as const;

type DashboardResult = { refetch: () => void } & (
  | { isPending: true; isError: false; data: undefined }
  | { isPending: false; isError: true; data: undefined }
  | { isPending: false; isError: false; data: Dashboard }
);

export function useDashboard(): DashboardResult {
  const { data: me } = useMe();
  const hasRealWedding = Boolean(me?.wedding);
  const details = useWeddingDetails();
  const dashboard = useQuery({ queryKey: DASHBOARD_QUERY_KEY, queryFn: getDashboard });

  const real = hasRealWedding ? details.data : undefined;
  const data = useMemo(() => {
    if (!dashboard.data || !real) return dashboard.data;
    return {
      ...dashboard.data,
      wedding: {
        ...dashboard.data.wedding,
        brideName: real.brideName,
        groomName: real.groomName,
        date: real.date,
        city: real.city,
        ...weddingCountdown(real.date),
      },
    };
  }, [dashboard.data, real]);

  const refetch = () => {
    void dashboard.refetch();
    if (hasRealWedding) void details.refetch();
  };

  if (dashboard.isError || (hasRealWedding && details.isError)) {
    return { isPending: false, isError: true, data: undefined, refetch };
  }
  if (!data || (hasRealWedding && !real)) {
    return { isPending: true, isError: false, data: undefined, refetch };
  }
  return { isPending: false, isError: false, data, refetch };
}
