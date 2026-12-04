// The event's details as cards (Stitch "Event detail" frames, plan events.md 2.4): white, a 3 px burgundy top
// border and a round burgundy icon. Date (with the weekday), Time (with how long, only with an end time), Venue
// (wider, with the address and "Open map" on its own line, or "No venue yet") and Dress code (only when set).
// Hover and keyboard focus inside a card: burgundy border, bigger shadow, and a 2 px lift unless "reduce motion".
import type { Event } from '@mmm/shared';
import { CalendarDays, Clock, ExternalLink, MapPin, Shirt, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { durationParts, formatLongDate, formatTimeRange, formatWeekday } from '@/lib/format';
import { focusRing } from '../styles';

const cardClass = [
  'flex flex-col rounded-xl border border-card-border border-t-[3px] border-t-burgundy bg-white p-5 shadow-sm',
  'transition-[translate,box-shadow,border-color] duration-150 ease-out',
  'hover:border-burgundy hover:shadow-md motion-safe:hover:-translate-y-0.5',
  'focus-within:border-burgundy focus-within:shadow-md motion-safe:focus-within:-translate-y-0.5',
].join(' ');

function InfoCard({
  icon: Icon,
  label,
  value,
  sub,
  className = '',
  children,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  sub?: string | undefined;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={`${cardClass} ${className}`}>
      <div className="mb-3.5 flex size-11 items-center justify-center rounded-full bg-burgundy text-white">
        <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
      </div>
      <dt className="text-[11px] leading-[14px] font-semibold tracking-wider text-ink-secondary uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-lg leading-6 font-semibold break-words text-ink">{value}</dd>
      {sub && <dd className="mt-1 text-[13px] break-words text-ink-secondary">{sub}</dd>}
      {children}
    </div>
  );
}

/** "3 hours", "1 hour 45 minutes", "40 minutes". */
function useDurationText() {
  const { t } = useTranslation();
  return (start: string, end: string) => {
    const { hours, minutes } = durationParts(start, end);
    const hoursText = t('events.detail.durationHours', { count: hours });
    const minutesText = t('events.detail.durationMinutes', { count: minutes });
    if (hours === 0) return minutesText;
    if (minutes === 0) return hoursText;
    return t('events.detail.durationBoth', { hours: hoursText, minutes: minutesText });
  };
}

export function InfoCards({ event }: { event: Event }) {
  const { t } = useTranslation();
  const durationText = useDurationText();
  const hasDressCode = Boolean(event.dressCode);

  return (
    <dl
      aria-label={t('events.detail.detailsLabel')}
      className={`grid items-stretch gap-4 tablet:grid-cols-2 ${
        hasDressCode ? 'desktop:grid-cols-[1fr_1fr_1.6fr_1fr]' : 'desktop:grid-cols-[1fr_1fr_1.6fr]'
      }`}
    >
      <InfoCard
        icon={CalendarDays}
        label={t('events.detail.date')}
        value={formatLongDate(event.date)}
        sub={formatWeekday(event.date)}
      />
      <InfoCard
        icon={Clock}
        label={t('events.detail.time')}
        value={formatTimeRange(event.startTime, event.endTime)}
        sub={event.endTime ? durationText(event.startTime, event.endTime) : undefined}
      />
      <InfoCard
        icon={MapPin}
        label={t('events.detail.venue')}
        value={event.venueName ?? t('events.list.noVenue')}
        sub={event.address}
        className="tablet:col-span-2 desktop:col-span-1"
      >
        {event.mapLink && (
          <dd className="mt-auto pt-3">
            <a
              href={event.mapLink}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1 rounded text-[13px] font-semibold text-burgundy hover:underline ${focusRing}`}
            >
              <span>{t('events.detail.openMap')}</span>
              <ExternalLink aria-hidden="true" className="size-3.5" strokeWidth={2} />
              <span className="sr-only">{t('events.detail.newTab')}</span>
            </a>
          </dd>
        )}
      </InfoCard>
      {event.dressCode && (
        <InfoCard icon={Shirt} label={t('events.detail.dressCode')} value={event.dressCode} />
      )}
    </dl>
  );
}
