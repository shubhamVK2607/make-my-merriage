// Inside RequireAuth. Member pages need a wedding: without one, go to /app/setup (owner's answer 8).
// /app/setup is the other way round: a user who already has a wedding goes to /app.
import { Navigate, Outlet } from 'react-router';
import { useMe } from '@/features/auth/hooks/useMe';
import { AFTER_LOGIN_PATH, SETUP_PATH } from '@/features/auth/safeNext';

export function RequireWedding() {
  const { data: me } = useMe();
  return me?.wedding ? <Outlet /> : <Navigate to={SETUP_PATH} replace />;
}

export function RequireNoWedding() {
  const { data: me } = useMe();
  return me?.wedding ? <Navigate to={AFTER_LOGIN_PATH} replace /> : <Outlet />;
}
