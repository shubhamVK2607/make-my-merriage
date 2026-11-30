// Planning app pages are only for logged-in people (plan auth.md 2.3). Logged out: go to Log in with
// `next` set to this page. If this person was logged in a moment ago (the server said NOT_LOGGED_IN,
// for example the session ended), Log in also shows the grey "Your session has ended" note.
// Used as a layout route, so it stays on screen while the person moves between app pages.
import { useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { useMe } from '@/features/auth/hooks/useMe';
import { loginPathWithNext } from '@/features/auth/safeNext';
import { ErrorScreen, LoadingScreen } from './GuardScreens';

export function RequireAuth() {
  const { data: me, isPending, refetch } = useMe();
  const location = useLocation();
  // Remembers that a user was shown here, so a later "logged out" means the session ended.
  // A full reload starts again with false, so a reload of Log in shows no note (plan 2.3).
  const [hadUser, setHadUser] = useState(false);
  if (me && !hadUser) setHadUser(true);

  if (me) return <Outlet />;
  if (isPending) return <LoadingScreen />;
  if (me === null) {
    return (
      <Navigate
        to={loginPathWithNext(location.pathname + location.search)}
        state={hadUser ? { sessionEnded: true } : undefined}
        replace
      />
    );
  }
  // The server could not be reached and there is no earlier answer to fall back on.
  return <ErrorScreen onRetry={() => void refetch()} />;
}
