// The dashboard answer. Screens only ever read this hook, so swapping the dummy data for the real
// endpoint later changes nothing on screen (plan dashboard.md section 3).
import { useQuery } from '@tanstack/react-query';
import { getDashboard } from '../api';

export const DASHBOARD_QUERY_KEY = ['dashboard'] as const;

export function useDashboard() {
  return useQuery({ queryKey: DASHBOARD_QUERY_KEY, queryFn: getDashboard });
}
