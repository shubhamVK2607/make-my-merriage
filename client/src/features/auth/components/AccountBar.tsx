// Temporary: "Logged in as <email>" and a Log out button on the placeholder /app pages, until the
// app has a real menu (owner's answer 13).
import { LogOut } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/Alert';
import { Spinner } from '@/components/Spinner';
import { useLogout } from '../hooks/useLogout';
import { useMe } from '../hooks/useMe';

export function AccountBar() {
  const { t } = useTranslation();
  const { data: me } = useMe();
  const logout = useLogout();

  if (!me) return null;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-secondary">
          {t('auth.account.loggedInAs', { email: me.user.email })}
        </p>
        <button
          type="button"
          onClick={() => logout.mutate()}
          disabled={logout.isPending}
          className="flex h-10 items-center gap-2 rounded-[10px] border border-card-border bg-white px-4 text-sm font-medium text-ink transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy enabled:cursor-pointer enabled:hover:bg-stone disabled:cursor-not-allowed disabled:opacity-75"
        >
          {logout.isPending ? (
            <Spinner />
          ) : (
            <LogOut aria-hidden="true" className="size-4" strokeWidth={1.75} />
          )}
          <span>{t(logout.isPending ? 'auth.account.loggingOut' : 'auth.account.logout')}</span>
        </button>
      </div>
      {logout.isError && <Alert tone="error">{t('auth.errors.server')}</Alert>}
    </div>
  );
}
