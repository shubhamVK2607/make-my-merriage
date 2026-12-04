// "Event not found" (Stitch "Event detail - Event not found", plan events.md 2.4): shown when the server answers
// NOT_FOUND (deleted, or another wedding's event) or BAD_REQUEST (the address holds no real id).
import { ArrowLeft, CalendarX2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { primaryButton } from '../styles';

export function EventNotFound() {
  const { t } = useTranslation();
  return (
    <section className="flex justify-center py-6">
      <div className="flex w-full max-w-[560px] flex-col items-center rounded-xl border border-card-border bg-white px-9 py-10 text-center shadow-sm">
        <div className="mb-6 flex size-16 items-center justify-center rounded-full bg-stone-frame">
          <CalendarX2 aria-hidden="true" className="size-7 text-burgundy" strokeWidth={1.5} />
        </div>
        <h1 className="text-[26px] leading-8 font-semibold text-ink">
          {t('events.notFound.title')}
        </h1>
        <p className="mt-2 max-w-[380px] text-sm text-ink-secondary">{t('events.notFound.text')}</p>
        <Link to="/app/events" className={`${primaryButton} mt-8`}>
          <ArrowLeft aria-hidden="true" className="size-[18px]" strokeWidth={2} />
          <span>{t('events.notFound.back')}</span>
        </Link>
      </div>
    </section>
  );
}
