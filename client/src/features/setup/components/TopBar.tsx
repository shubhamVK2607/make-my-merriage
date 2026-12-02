// Top of the white panel: the round initials and a "Log out" text button (plan setup.md 2.2).
// Below 1024 px the logo and the app name sit on the left, because the dark panel is hidden.
import { useTranslation } from 'react-i18next';
import { useLogout } from '@/features/auth/hooks/useLogout';
import { useMe } from '@/features/auth/hooks/useMe';
import { Logo } from '@/features/landing/components/Logo';
import { capitaliseWords, initialsOf } from '@/lib/format';

export function TopBar() {
  const { t } = useTranslation();
  const { data: me } = useMe();
  const logout = useLogout();

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex w-full items-center justify-between desktop:justify-end">
        <div className="flex items-center gap-2 desktop:hidden">
          <Logo />
          <span className="font-semibold tracking-tight text-ink">{t('app.name')}</span>
        </div>
        <div className="flex items-center gap-3">
          {me && (
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full border border-card-border bg-stone text-xs font-semibold text-ink"
            >
              {initialsOf(capitaliseWords(me.user.name.trim()))}
            </span>
          )}
          <button
            type="button"
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
            className="rounded py-1 text-[13px] font-medium text-ink-secondary transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy enabled:cursor-pointer enabled:hover:text-ink disabled:cursor-not-allowed"
          >
            {t(logout.isPending ? 'weddingSetup.topBar.loggingOut' : 'weddingSetup.topBar.logout')}
          </button>
        </div>
      </div>
      {logout.isError && (
        <p role="alert" className="text-xs text-error-dark">
          {t('auth.errors.server')}
        </p>
      )}
    </div>
  );
}
