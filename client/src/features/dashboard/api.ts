// Calls for the dashboard (API document section 6).
// TODAY this returns dummy data after a short wait. When GET /api/dashboard exists, only the inside of
// `getDashboard` changes (to `apiFetch<Dashboard>('/api/dashboard')`) and the dummy folder is deleted.
import type { Dashboard } from '@mmm/shared';
import { ApiError } from '@/lib/apiFetch';
import { getDevDashState } from '@/lib/devDashState';
import { buildDummyDashboard } from './dummy/dashboardFixtures';

const DUMMY_WAIT_MS = 600;

export async function getDashboard(): Promise<Dashboard> {
  const state = getDevDashState();
  // Development only: "loading" never finishes and "error" always fails, so those screens can be looked at calmly.
  if (state === 'loading') return new Promise<Dashboard>(() => undefined);
  await new Promise((resolve) => setTimeout(resolve, DUMMY_WAIT_MS));
  if (state === 'error') {
    throw new ApiError(500, { code: 'SERVER_ERROR', message: 'Dummy dashboard error.' });
  }
  return buildDummyDashboard(state);
}
