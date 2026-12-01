// Inside RequireAuth. Member pages need a wedding: without one, go to /app/setup (owner's answer 8).
// /app/setup is the other way round: a user who already has a wedding goes to /app.
// `useWedding` also answers with the fake wedding while the development-only switch is on.
import { Navigate, Outlet } from 'react-router';
import { useMe } from '@/features/auth/hooks/useMe';
import { useWedding } from '@/features/auth/hooks/useWedding';
import { AFTER_LOGIN_PATH, SETUP_PATH } from '@/features/auth/safeNext';

export function RequireWedding() {
  const wedding = useWedding();
  return wedding ? <Outlet /> : <Navigate to={SETUP_PATH} replace />;
}

export function RequireNoWedding() {
  const { data: me } = useMe();
  return me?.wedding ? <Navigate to={AFTER_LOGIN_PATH} replace /> : <Outlet />;
}
