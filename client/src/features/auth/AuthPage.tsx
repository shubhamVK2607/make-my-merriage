// The Log in / Sign up screen, used for /app/login and /app/signup (plan auth.md 2.1).
// Log in is built. Sign up shows a short "coming in the next step" note until its form is built.
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router';
import { Alert } from '@/components/Alert';
import { LOGIN_PATH } from '@/features/landing/links';
import { readAuthState, type AuthMode } from './authState';
import { AuthLayout } from './components/AuthLayout';
import { AuthSwitch } from './components/AuthSwitch';
import { LoginForm } from './components/LoginForm';
import { RepliesCard } from './components/RepliesCard';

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

  return (
    <AuthLayout card={<RepliesCard />}>
      <AuthSwitch mode={mode} email={email} />

      <h1 className="mb-2 text-2xl leading-tight font-semibold tracking-tight text-ink tablet:text-[32px]">
        {t(`auth.${mode}.title`)}
      </h1>
      <p className="mb-7 text-sm text-ink-secondary">{t(`auth.${mode}.subtitle`)}</p>

      {mode === 'login' ? (
        <LoginForm
          email={email}
          onEmailChange={setEmail}
          sessionEnded={routerState.sessionEnded ?? false}
          next={searchParams.get('next')}
        />
      ) : (
        <div className="flex flex-col gap-4">
          <Alert tone="info">{t('auth.signup.comingSoon')}</Alert>
          <p className="mt-3 text-center text-sm text-ink-secondary">
            {t('auth.signup.haveAccount')}{' '}
            <Link
              to={LOGIN_PATH}
              state={{ email }}
              className="ml-1 font-medium text-burgundy hover:underline"
            >
              {t('auth.signup.logIn')}
            </Link>
          </p>
        </div>
      )}
    </AuthLayout>
  );
}
