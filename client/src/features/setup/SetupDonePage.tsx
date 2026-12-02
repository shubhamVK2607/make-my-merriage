// "Your wedding is ready" at /app/setup/done (plan setup.md 2.6, answer 1): one white card on a stone
// background, with the names, date, city, countdown, the website address with Copy, three next steps and
// "Go to your dashboard". Opening it again later shows the same screen.
//
// It reads the wedding from the `['wedding']` cache, which is filled the moment the wedding is created,
// before "who is logged in" knows about it. So this page checks for a wedding itself instead of sitting
// behind RequireWedding (see useCreateWedding for why the order matters).
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CalendarDays, Check, ChevronRight, Globe, Mail, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate } from 'react-router';
import { LegalLinks } from '@/components/LegalLinks';
import { useWedding } from '@/features/auth/hooks/useWedding';
import { AFTER_LOGIN_PATH, SETUP_PATH } from '@/features/auth/safeNext';
import { useWeddingDetails } from '@/features/wedding/hooks/useWeddingDetails';
import { formatLongDate, weddingCountdown } from '@/lib/format';
import { ErrorScreen, LoadingScreen } from '@/routes/guards/GuardScreens';
import { withoutScheme } from './slugStatus';

const COPIED_MS = 2000;

const nextSteps = [
  { to: '/app/events', labelKey: 'weddingSetup.done.next.events', Icon: CalendarDays },
  { to: '/app/guests', labelKey: 'weddingSetup.done.next.guests', Icon: Users },
  { to: '/app/invitations', labelKey: 'weddingSetup.done.next.invite', Icon: Mail },
] as const;

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy';

export function SetupDonePage() {
  const { t } = useTranslation();
  const meWedding = useWedding();
  const details = useWeddingDetails();
  const [copied, setCopied] = useState(false);
  const addressRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  const wedding = details.data;
  if (!wedding) {
    // No wedding at all: back to setup. The development-only fake wedding has no details: go to /app.
    if (!meWedding) return <Navigate to={SETUP_PATH} replace />;
    if (details.isError) return <ErrorScreen onRetry={() => void details.refetch()} />;
    if (details.isPending && details.fetchStatus === 'idle') {
      return <Navigate to={AFTER_LOGIN_PATH} replace />;
    }
    return <LoadingScreen />;
  }

  const { phase, daysLeft } = weddingCountdown(wedding.date);
  const countdown =
    phase === 'after'
      ? t('weddingSetup.glance.passed')
      : phase === 'today'
        ? t('weddingSetup.glance.today')
        : t('weddingSetup.glance.daysToGo', { count: daysLeft });

  const websiteUrl = wedding.websiteUrl;

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(websiteUrl);
      setCopied(true);
    } catch {
      // The browser does not allow copying here: select the address so it can be copied by hand.
      const node = addressRef.current;
      const selection = window.getSelection();
      if (node && selection) selection.selectAllChildren(node);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-between bg-stone px-4 py-10 tablet:px-6">
      <main className="flex w-full flex-1 items-center justify-center">
        <div className="w-full max-w-[560px] rounded-3xl bg-white p-6 text-center shadow-[0_4px_24px_rgba(0,0,0,0.06)] tablet:p-10">
          <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-full bg-teal-light">
            <Check aria-hidden="true" className="size-8 text-teal" strokeWidth={2.5} />
          </div>
          <h1 className="mb-2 text-[28px] leading-tight font-semibold tracking-tight text-ink tablet:text-[36px]">
            {t('weddingSetup.done.title')}
          </h1>
          <p className="mb-2 font-display text-[32px] leading-tight text-burgundy italic tablet:text-[40px]">
            {t('weddingSetup.glance.couple', {
              bride: wedding.brideName,
              groom: wedding.groomName,
            })}
          </p>
          <p className="mb-6 text-sm font-medium text-ink-secondary">
            {t('weddingSetup.done.summary', {
              date: formatLongDate(wedding.date),
              city: wedding.city,
              countdown,
            })}
          </p>

          <div className="mb-7 flex items-center justify-between gap-3 rounded-xl border border-card-border bg-stone-frame px-4 py-3.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <Globe
                aria-hidden="true"
                className="size-5 shrink-0 text-ink-secondary"
                strokeWidth={1.75}
              />
              <span ref={addressRef} className="truncate font-mono text-[13px] text-ink">
                {withoutScheme(websiteUrl)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => void copyAddress()}
              aria-label={copied ? undefined : t('weddingSetup.done.copyLabel')}
              className={`shrink-0 cursor-pointer rounded text-sm font-semibold text-burgundy transition-opacity hover:opacity-80 ${focusRing}`}
            >
              <span role="status">
                {copied ? t('weddingSetup.done.copied') : t('weddingSetup.done.copy')}
              </span>
            </button>
          </div>

          <nav aria-label={t('weddingSetup.done.nextLabel')} className="mb-7 text-left">
            <ul className="flex flex-col gap-1.5">
              {nextSteps.map(({ to, labelKey, Icon }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className={`group -mx-1.5 flex items-center gap-3.5 rounded-lg p-1.5 transition-colors hover:bg-stone ${focusRing}`}
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-stone-frame">
                      <Icon
                        aria-hidden="true"
                        className="size-[18px] text-burgundy"
                        strokeWidth={1.75}
                      />
                    </span>
                    <span className="text-sm font-medium text-ink">{t(labelKey)}</span>
                    <ChevronRight
                      aria-hidden="true"
                      className="ml-auto size-4 text-ink-secondary opacity-0 transition-opacity group-hover:opacity-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <Link
            to={AFTER_LOGIN_PATH}
            className={`flex h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-burgundy text-base font-medium text-white shadow-sm transition-colors hover:bg-burgundy-dark ${focusRing}`}
          >
            <span>{t('weddingSetup.done.dashboard')}</span>
            <ArrowRight aria-hidden="true" className="size-[18px]" />
          </Link>
        </div>
      </main>
      <footer className="flex justify-center pt-8 pb-2">
        <LegalLinks dot />
      </footer>
    </div>
  );
}
