// The small guest-phone card that overlaps the hero dashboard (large screens only). Decorative.
import { useTranslation } from 'react-i18next';

export function HeroGuestCard() {
  const { t } = useTranslation();

  return (
    <div
      aria-hidden="true"
      className="absolute -right-6 -bottom-8 z-20 hidden w-64 flex-col rounded-2xl border border-card-border bg-white p-4 text-left text-ink shadow-2xl desktop:flex"
    >
      <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-card-border" />
      <p className="text-[10px] font-bold tracking-wider text-ink-secondary uppercase">
        {t('landing.guestCard.greeting')}
      </p>
      <p className="mt-0.5 mb-3 font-display text-xl font-bold text-burgundy">
        {t('landing.guestCard.couple')}
      </p>
      <div className="rounded-xl border border-card-border bg-stone p-3">
        <p className="text-xs font-bold text-ink">{t('landing.guestCard.event')}</p>
        <p className="mt-0.5 text-[11px] text-ink-secondary">{t('landing.guestCard.time')}</p>
        <div className="mt-3 flex items-center gap-2">
          <span className="rounded-md bg-burgundy px-3 py-1 text-[11px] font-semibold text-white">
            {t('landing.guestCard.yes')}
          </span>
          <span className="rounded-md border border-card-border bg-white px-3 py-1 text-[11px] font-medium text-ink-secondary">
            {t('landing.guestCard.no')}
          </span>
        </div>
      </div>
    </div>
  );
}
