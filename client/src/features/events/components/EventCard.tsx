// One event as a card in the grid (plan events.md 2.2, owner's grid design): a burgundy gradient top with the big
// day number, month, weekday and an "in N days" chip; then the name, time range, venue (or "No venue yet"), a
// "Needs details" dot, a preview of up to 3 schedule items and a footer with the item count and a chevron.
// A past event is lighter: a grey top and a "Done" chip.
//
// The whole card opens the event, with ONE link (on the name) stretched over the card by its ::after. The "..."
// menu sits above that link (z-10), so it is a real button next to the link, not inside it. On hover and on
// keyboard focus the card lifts 2 px, gets a burgundy border and a stone schedule area, and the chevron moves;
// with "reduce motion" only the colours and shadow change.
import type { Event } from '@mmm/shared';
import { Check, ChevronRight, Clock, Copy, Ellipsis, MapPin, Pencil, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Menu } from '@/components/Menu';
import {
  daysFromToday,
  formatDateBlock,
  formatTime,
  formatTimeRange,
  formatWeekday,
} from '@/lib/format';
import { eventCardId, isPastDate, schedulePreview } from '../journey';
import { focusRing } from '../styles';
import { hasVenue } from '../venueLink';

const cardClass = [
  'group relative flex flex-1 flex-col rounded-xl border border-card-border bg-white shadow-sm',
  'transition-[translate,box-shadow,border-color] duration-150 ease-out',
  'hover:border-burgundy hover:shadow-md motion-safe:hover:-translate-y-0.5',
  'has-[a:focus-visible]:border-burgundy has-[a:focus-visible]:shadow-md motion-safe:has-[a:focus-visible]:-translate-y-0.5',
  'has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-burgundy',
  // An open menu must paint over the cards below it.
  'has-[[aria-expanded=true]]:z-20',
].join(' ');

const highlightClass = 'border-burgundy ring-4 ring-burgundy/25';

const menuButtonClass = (past: boolean) =>
  `relative z-10 flex size-9 cursor-pointer items-center justify-center rounded-lg transition-colors ${focusRing} ${
    past
      ? 'text-ink-secondary hover:bg-black/5'
      : 'text-white hover:bg-white/15 focus-visible:outline-white'
  }`;

export function EventCard({
  event,
  highlighted,
  onEdit,
  onDuplicate,
  onDelete,
}: {
  event: Event;
  /** Shown for a moment after its date is chosen in the journey strip. */
  highlighted: boolean;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const { t } = useTranslation();
  const past = isPastDate(event.date);
  const { day, month } = formatDateBlock(event.date);
  const daysLeft = daysFromToday(event.date);
  const { shown, more } = schedulePreview(event.schedule);
  // The venue name, else the address; "No venue yet" only when there is no name, address or map link (`hasVenue`).
  const venueLine =
    event.venueName ||
    event.address ||
    (hasVenue(event) ? t('events.card.mapLinkOnly') : t('events.list.noVenue'));

  return (
    <article
      id={eventCardId(event.id)}
      className={`${cardClass} ${highlighted ? highlightClass : ''}`}
    >
      <div
        className={`flex items-end justify-between gap-3 rounded-t-[11px] px-5 pt-4 pb-4 ${
          past
            ? 'bg-stone-muted text-ink-secondary'
            : 'bg-linear-to-br from-burgundy to-burgundy-dark text-white'
        }`}
      >
        <div aria-hidden="true" className="leading-none">
          <p className="text-[44px] leading-none font-semibold">{day}</p>
          <p className="mt-2 text-xs font-semibold tracking-wider">
            {month} · {formatWeekday(event.date).toUpperCase()}
          </p>
        </div>
        {past ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-medium whitespace-nowrap text-ink-secondary">
            <Check aria-hidden="true" className="size-3.5" strokeWidth={2.25} />
            {t('events.card.done')}
          </span>
        ) : (
          <span className="rounded-full bg-teal-light px-2.5 py-1 text-xs font-medium whitespace-nowrap text-teal">
            {daysLeft === 0 ? t('events.card.today') : t('events.card.inDays', { count: daysLeft })}
          </span>
        )}
      </div>

      <div className="absolute top-2 right-2 z-10">
        <Menu
          trigger={<Ellipsis aria-hidden="true" className="size-5" strokeWidth={2} />}
          buttonLabel={t('events.card.menuLabel', { name: event.name })}
          buttonClassName={menuButtonClass(past)}
          items={[
            {
              label: t('events.card.edit'),
              onSelect: onEdit,
              icon: <Pencil aria-hidden="true" className="size-4" strokeWidth={1.75} />,
            },
            {
              label: t('events.card.duplicate'),
              onSelect: onDuplicate,
              icon: <Copy aria-hidden="true" className="size-4" strokeWidth={1.75} />,
            },
            {
              label: t('events.card.delete'),
              onSelect: onDelete,
              tone: 'danger',
              icon: <Trash2 aria-hidden="true" className="size-4" strokeWidth={1.75} />,
            },
          ]}
        />
      </div>

      <div className={`flex flex-1 flex-col gap-3 p-5 ${past ? 'text-ink-secondary' : ''}`}>
        <h3 className="text-lg leading-6 font-semibold">
          <Link
            to={`/app/events/${event.id}`}
            className="block truncate rounded outline-none after:absolute after:inset-0 after:rounded-xl after:content-['']"
          >
            {event.name}
          </Link>
        </h3>
        <div className="space-y-1.5 text-sm text-ink-secondary">
          <p className="flex items-center gap-2">
            <Clock aria-hidden="true" className="size-4 shrink-0 text-teal" strokeWidth={1.75} />
            <span>{formatTimeRange(event.startTime, event.endTime)}</span>
          </p>
          <p className="flex min-w-0 items-center gap-2">
            <MapPin aria-hidden="true" className="size-4 shrink-0 text-teal" strokeWidth={1.75} />
            <span className="truncate">{venueLine}</span>
          </p>
          {event.needsDetails && (
            <p className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="mx-1.5 size-1.5 shrink-0 rounded-full bg-burgundy"
              />
              <span>{t('events.card.needsDetails')}</span>
            </p>
          )}
        </div>

        <div className="mt-auto rounded-lg bg-white p-3 transition-colors group-hover:bg-stone group-has-[a:focus-visible]:bg-stone">
          {shown.length > 0 ? (
            <ul aria-label={t('events.card.schedulePreview')} className="space-y-1.5 text-sm">
              {shown.map((item) => (
                <li key={item.id} className="flex gap-3">
                  <span className="w-[4.5rem] shrink-0 text-ink-secondary">
                    {formatTime(item.time)}
                  </span>
                  <span className="min-w-0 truncate text-ink">{item.title}</span>
                </li>
              ))}
              {more > 0 && (
                <li className="text-ink-secondary">
                  {t('events.card.moreItems', { count: more })}
                </li>
              )}
            </ul>
          ) : (
            <p className="text-sm text-ink-secondary">{t('events.card.noSchedule')}</p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-card-border px-5 py-3 text-sm text-ink-secondary">
        <span>{t('events.card.scheduleCount', { count: event.schedule.length })}</span>
        <ChevronRight
          aria-hidden="true"
          className="size-5 transition-[translate,color] duration-150 ease-out group-hover:text-burgundy group-has-[a:focus-visible]:text-burgundy motion-safe:group-hover:translate-x-1 motion-safe:group-has-[a:focus-visible]:translate-x-1"
          strokeWidth={1.75}
        />
      </div>
    </article>
  );
}
