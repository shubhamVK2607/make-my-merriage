// "Your wedding at a glance" on the dark panel. It follows what is typed (plan setup.md 2.2):
// grey skeleton bars before anything is typed, then the names, the long date and city, the countdown
// pill and, from step 2 on, the website address (struck through while it is taken).
import { isRealDate } from '@mmm/shared';
import { Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatLongDate, weddingCountdown } from '@/lib/format';
import { CountdownPill } from './CountdownPill';

interface GlanceCardProps {
  brideName: string;
  groomName: string;
  date: string;
  city: string;
  /** The address without `https://`, once known. */
  address?: string;
  addressTaken: boolean;
}

export function GlanceCard({
  brideName,
  groomName,
  date,
  city,
  address,
  addressTaken,
}: GlanceCardProps) {
  const { t } = useTranslation();
  const bride = brideName.trim();
  const groom = groomName.trim();
  const place = city.trim();
  const validDate = isRealDate(date) ? date : '';
  const couple =
    bride && groom ? t('weddingSetup.glance.couple', { bride, groom }) : bride || groom;
  const dateCity = [validDate && formatLongDate(validDate), place].filter(Boolean).join(' · ');
  const empty = !couple && !dateCity;

  return (
    <div className="relative w-full max-w-[360px] rounded-2xl bg-white p-5 shadow-xl">
      <p className="mb-2.5 text-[11px] font-semibold tracking-wider text-ink-secondary uppercase">
        {t('weddingSetup.glance.title')}
      </p>
      {empty ? (
        <div className="flex flex-col gap-2.5 py-1">
          <div className="h-6 w-3/5 rounded-md bg-stone-muted" />
          <div className="h-3.5 w-4/5 rounded-md bg-stone-muted" />
          <div className="h-5 w-1/3 rounded-full bg-stone-muted" />
        </div>
      ) : (
        <>
          {couple && (
            <p className="truncate font-display text-[28px] leading-[34px] font-semibold text-ink">
              {couple}
            </p>
          )}
          {dateCity && <p className="mt-1 text-sm text-ink-secondary">{dateCity}</p>}
          {validDate && (
            <div className="mt-3">
              <CountdownPill {...weddingCountdown(validDate)} />
            </div>
          )}
        </>
      )}
      {address && (
        <>
          <div className="my-3 h-px w-full bg-stone-frame" />
          <p
            className={`flex items-center gap-1.5 text-[13px] text-ink-secondary ${
              addressTaken ? 'line-through opacity-60' : ''
            }`}
          >
            <Globe className="size-[15px] shrink-0" strokeWidth={1.75} />
            <span className="truncate">{address}</span>
          </p>
        </>
      )}
    </div>
  );
}
