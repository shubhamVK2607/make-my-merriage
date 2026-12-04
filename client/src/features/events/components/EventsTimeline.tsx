// The events as a timeline (Stitch "Events - Filled", plan events.md 2.2): a 2 px burgundy line on the left,
// one heading with a dot per date, and under it a white card per event that opens its page. The server has
// already sorted them (date, start time, then the order they were added), so grouping keeps that order.
//
// Card motion (plan 2.7): on hover and on keyboard focus the card lifts 2 px with a bigger shadow and a
// burgundy border, and the arrow slides 2 px right. With "reduce motion" only the colours and shadow change.
import type { Event } from '@mmm/shared';
import { ChevronRight, Clock, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { formatDateBlock, formatLongDate, formatTimeRange } from '@/lib/format';
import { NeedsDetailsPill } from './NeedsDetailsPill';

interface DateGroup {
  date: string;
  events: Event[];
}

/** Events next to each other with the same date go in one group, in the order given. */
function groupByDate(events: readonly Event[]): DateGroup[] {
  const groups: DateGroup[] = [];
  for (const event of events) {
    const last = groups.at(-1);
    if (last?.date === event.date) last.events.push(event);
    else groups.push({ date: event.date, events: [event] });
  }
  return groups;
}

function DateBlock({ date }: { date: string }) {
  const { day, month } = formatDateBlock(date);
  return (
    <div
      aria-hidden="true"
      className="flex size-16 shrink-0 flex-col items-center justify-center rounded-lg bg-burgundy leading-none text-white"
    >
      <span className="text-[22px] font-semibold">{day}</span>
      <span className="mt-1 text-[11px] font-semibold tracking-wider text-white/85">{month}</span>
    </div>
  );
}

const cardClass = [
  'group flex flex-wrap items-center gap-x-5 gap-y-3 rounded-xl border border-card-border bg-white p-5 shadow-sm',
  'transition-[translate,box-shadow,border-color] duration-150 ease-out',
  'hover:border-burgundy hover:shadow-md motion-safe:hover:-translate-y-0.5',
  'focus-visible:border-burgundy focus-visible:shadow-md motion-safe:focus-visible:-translate-y-0.5',
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy',
].join(' ');

const arrowClass = [
  'size-5 shrink-0 text-ink-secondary transition-[translate,color] duration-150 ease-out',
  'group-hover:text-burgundy group-focus-visible:text-burgundy',
  'motion-safe:group-hover:translate-x-0.5 motion-safe:group-focus-visible:translate-x-0.5',
].join(' ');

function EventRow({ event }: { event: Event }) {
  const { t } = useTranslation();
  return (
    <Link to={`/app/events/${event.id}`} className={cardClass}>
      <DateBlock date={event.date} />
      <div className="min-w-0 flex-1 basis-44">
        <h3 className="truncate text-lg leading-6 font-semibold text-ink">{event.name}</h3>
        <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-secondary">
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            <Clock aria-hidden="true" className="size-4 shrink-0 text-teal" strokeWidth={1.75} />
            {formatTimeRange(event.startTime, event.endTime)}
          </span>
          <span className="flex min-w-0 items-center gap-1.5">
            <MapPin aria-hidden="true" className="size-4 shrink-0 text-teal" strokeWidth={1.75} />
            <span className="truncate">{event.venueName ?? t('events.list.noVenue')}</span>
          </span>
        </p>
      </div>
      <div className="ml-auto flex shrink-0 items-center gap-3">
        {event.needsDetails && <NeedsDetailsPill />}
        <ChevronRight aria-hidden="true" className={arrowClass} strokeWidth={1.75} />
      </div>
    </Link>
  );
}

export function EventsTimeline({ events }: { events: readonly Event[] }) {
  const { t } = useTranslation();
  return (
    <section aria-label={t('events.list.label')}>
      <ol className="ml-1.5 space-y-9 border-l-2 border-burgundy pl-6">
        {groupByDate(events).map((group) => (
          <li key={group.date}>
            <h2 className="flex items-center gap-2 text-[11px] leading-[14px] font-semibold tracking-wider text-burgundy uppercase">
              {/* The dot sits on the line: 6 px (half the dot) + 24 px padding + 1 px (half the line). */}
              <span
                aria-hidden="true"
                className="-ml-[31px] size-3 shrink-0 rounded-full bg-burgundy ring-4 ring-stone"
              />
              {formatLongDate(group.date)}
            </h2>
            <ul className="mt-4 space-y-3">
              {group.events.map((event) => (
                <li key={event.id}>
                  <EventRow event={event} />
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}
