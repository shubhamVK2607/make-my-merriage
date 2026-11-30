// The Log in / Sign up screen, used for /app/login and /app/signup (plan auth.md 2.1).
// Both modes share one frame, so the page does not jump when the switch is pressed.
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { readAuthState, type AuthMode } from './authState';
import { AuthLayout } from './components/AuthLayout';
import { AuthSwitch } from './components/AuthSwitch';
import { LoginForm } from './components/LoginForm';
import { RepliesCard } from './components/RepliesCard';
import { SignupForm } from './components/SignupForm';
import { StepsCard } from './components/StepsCard';

export function AuthPage({ mode }: { mode: AuthMode }) {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // Read the router state once. It is kept in the browser history, so it is cleared right after
  // (below); otherwise a reload or the Back button would show "Your session has ended" again.
  const [routerState] = useState(() => readAuthState(location.state));
  const [email, setEmail] = useState(routerState.email ?? '');

  useEffect(() => {
    if (location.state != null) {
      void navigate(
        { pathname: location.pathname, search: location.search, hash: location.hash },
        { replace: true },
      );
    }
  }, [location, navigate]);

  const isLogin = mode === 'login';

  return (
    <AuthLayout
      card={isLogin ? <RepliesCard /> : <StepsCard />}
      footerNote={isLogin ? undefined : t('auth.signup.privateNote')}
    >
      <AuthSwitch mode={mode} email={email} />

      <h1 className="mb-2 text-2xl leading-tight font-semibold tracking-tight text-ink tablet:text-[32px]">
        {t(`auth.${mode}.title`)}
      </h1>
      <p className="mb-7 text-sm text-ink-secondary">{t(`auth.${mode}.subtitle`)}</p>

      {isLogin ? (
        <LoginForm
          email={email}
          onEmailChange={setEmail}
          sessionEnded={routerState.sessionEnded ?? false}
          next={searchParams.get('next')}
        />
      ) : (
        <SignupForm email={email} onEmailChange={setEmail} />
      )}
    </AuthLayout>
  );
}
