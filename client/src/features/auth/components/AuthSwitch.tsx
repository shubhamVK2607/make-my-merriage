// The full-width "Log in | Sign up" switch. Each half is a link, so the address changes and the
// browser Back button works. The typed email goes along in the router state.
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { LOGIN_PATH, SIGNUP_PATH } from '@/features/landing/links';
import type { AuthMode } from '../authState';

const tabs = [
  { mode: 'login', to: LOGIN_PATH, labelKey: 'auth.switch.login' },
  { mode: 'signup', to: SIGNUP_PATH, labelKey: 'auth.switch.signup' },
] as const;

export function AuthSwitch({ mode, email }: { mode: AuthMode; email: string }) {
  const { t } = useTranslation();

  return (
    <nav
      aria-label={t('auth.switch.label')}
      className="mb-8 grid w-full grid-cols-2 rounded-xl bg-stone p-1 text-center"
    >
      {tabs.map((tab) => {
        const active = tab.mode === mode;
        return (
          <Link
            key={tab.mode}
            to={tab.to}
            state={{ email }}
            aria-current={active ? 'page' : undefined}
            className={`rounded-lg border py-2 text-sm font-medium transition-colors ${
              active
                ? 'border-card-border bg-white text-ink shadow-sm'
                : 'border-transparent text-ink-secondary hover:text-ink'
            }`}
          >
            {t(tab.labelKey)}
          </Link>
        );
      })}
    </nav>
  );
}
