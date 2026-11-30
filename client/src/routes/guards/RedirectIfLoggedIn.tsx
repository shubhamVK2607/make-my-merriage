// Around Log in and Sign up: someone already logged in goes into the app instead (plan auth.md 2.2).
// With a wedding: to a safe `next` or /app. Without one: to /app/setup.
// If the server cannot be reached, the screen is still shown, and sending the form shows the error.
import { Navigate, Outlet, useSearchParams } from 'react-router';
import { useMe } from '@/features/auth/hooks/useMe';
import { safeNext, SETUP_PATH } from '@/features/auth/safeNext';
import { LoadingScreen } from './GuardScreens';

export function RedirectIfLoggedIn() {
  const { data: me, isPending } = useMe();
  const [searchParams] = useSearchParams();

  if (me) {
    const to = me.wedding ? safeNext(searchParams.get('next')) : SETUP_PATH;
    return <Navigate to={to} replace />;
  }
  if (isPending) return <LoadingScreen />;
  return <Outlet />;
}
