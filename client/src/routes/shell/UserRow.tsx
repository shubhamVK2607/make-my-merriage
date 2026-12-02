// The bottom of the sidebar: round initials, name, role, and the Log out button
// (it replaces the temporary "Logged in as" bar, owner's answer 3).
import { LogOut } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Spinner } from '@/components/Spinner';
import { useLogout } from '@/features/auth/hooks/useLogout';
import { useMe } from '@/features/auth/hooks/useMe';
import { useWedding } from '@/features/auth/hooks/useWedding';
import { capitaliseWords } from '@/lib/format';

/** First letters of the first two words of the name: "Riya Sharma" gives "RS". */
function initialsOf(name: string): string {
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0] ?? '');
  return letters.join('').toLocaleUpperCase();
}

export function UserRow() {
  const { t } = useTranslation();
  const { data: me } = useMe();
  const wedding = useWedding();
  const logout = useLogout();

  if (!me) return null;
  const displayName = capitaliseWords(me.user.name.trim());

  return (
    <div className="border-t border-card-border pt-2">
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex size-8 shrink-0 items-center justify-center rounded-full border border-card-border bg-stone-frame text-xs font-semibold text-ink"
          >
            {initialsOf(displayName)}
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-[13px] font-semibold text-ink">{displayName}</span>
            {wedding && (
              <span className="text-[11px] font-medium uppercase tracking-wider text-ink-secondary">
                {t(`shell.role.${wedding.role}`)}
              </span>
            )}
          </span>
        </div>
        <button
          type="button"
          onClick={() => logout.mutate()}
          disabled={logout.isPending}
          aria-label={t('shell.logout')}
          title={t('shell.logout')}
          className="flex size-10 shrink-0 items-center justify-center rounded-lg text-ink-secondary transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy enabled:cursor-pointer enabled:hover:bg-stone enabled:hover:text-ink disabled:cursor-not-allowed disabled:opacity-75"
        >
          {logout.isPending ? (
            <Spinner />
          ) : (
            <LogOut aria-hidden="true" className="size-[18px]" strokeWidth={1.75} />
          )}
        </button>
      </div>
      {logout.isError && (
        <p role="alert" className="px-1 pt-1 text-xs text-error-dark">
          {t('auth.errors.server')}
        </p>
      )}
    </div>
  );
}
