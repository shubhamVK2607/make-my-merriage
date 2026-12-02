// One upcoming event: date block, name, time, venue (or "Needs venue"), a bar of replies and two numbers.
// The whole card opens the event (stretched link on the name).
import type { DashboardEvent } from '@mmm/shared';
import { MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { daysFromToday, formatDateBlock, formatTime } from '@/lib/format';
import { whenText } from '../whenText';
import { SegmentBar } from './ui/Bar';
import { CardHeading, DashCard } from './ui/DashCard';

export function EventCard({
  event,
  className = '',
}: {
  event: DashboardEvent;
  className?: string;
}) {
  const { t } = useTranslation();
  const block = formatDateBlock(event.date);
  const when = whenText(t, daysFromToday(event.date));

  return (
    <DashCard interactive className={`flex flex-col gap-3 ${className}`}>
      <div className="flex items-start gap-3">
        <div
          aria-hidden="true"
          className="flex size-12 shrink-0 flex-col items-center justify-center rounded-[10px] bg-stone-frame leading-none"
        >
          <span className="text-lg font-semibold text-burgundy">{block.day}</span>
          <span className="mt-0.5 text-[10px] font-semibold tracking-wider text-ink-secondary">
            {block.month}
          </span>
        </div>
        <div className="min-w-0">
          <CardHeading
            as="h3"
            to={`/app/events/${event.id}`}
            className="truncate text-base font-semibold text-ink"
          >
            {event.name}
          </CardHeading>
          <p className="text-[13px] text-ink-secondary">
            {t('dashboard.events.timeWhen', { time: formatTime(event.startTime), when })}
          </p>
        </div>
      </div>

      {event.needsDetails ? (
        <span className="inline-flex w-fit items-center gap-1 rounded-md bg-stone-frame px-2 py-0.5 text-xs font-semibold text-burgundy">
          <MapPin aria-hidden="true" className="size-3.5" strokeWidth={2} />
          {t('dashboard.events.needsVenue')}
        </span>
      ) : (
        <p className="flex items-center gap-1 truncate text-[13px] text-ink-secondary">
          <MapPin aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={1.75} />
          <span className="truncate">{event.venueName}</span>
        </p>
      )}

      <div>
        <SegmentBar
          segments={[
            { value: event.replies.yes, fillClass: 'bg-teal' },
            { value: event.replies.no, fillClass: 'bg-ink-secondary' },
            { value: event.replies.pending, fillClass: 'bg-silver' },
          ]}
        />
        <p className="sr-only">{t('dashboard.events.repliesSummary', event.replies)}</p>
      </div>

      <div className="flex items-center justify-between gap-2 text-[13px]">
        <span className="font-semibold text-ink">
          {t('dashboard.events.peopleComing', { count: event.peopleConfirmed })}
        </span>
        <span className="text-ink-secondary">
          {t('dashboard.events.families', { count: event.invitedFamilies })}
        </span>
      </div>
    </DashCard>
  );
}
