// The events as a grid of cards (plan events.md 2.2, owner's grid design), in date order, under the journey strip.
// 1 column on a phone, 2 on a tablet and 3 on a wide screen. The columns follow the width of this block, not the
// window, because the left menu takes 256 px of a desktop window (docs/decisions.md). The Add card ends the grid.
// It is hidden at the event limit.
import { useEffect, useRef, useState } from 'react';
import { LIMITS, type Event } from '@mmm/shared';
import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { buildJourney, eventCardId } from '../journey';
import { focusRing } from '../styles';
import { EventCard } from './EventCard';
import { JourneyStrip } from './JourneyStrip';

/** How long a card stays highlighted after its date is chosen in the strip. */
const HIGHLIGHT_MS = 1800;

export function EventsGrid({
  events,
  onAdd,
  onEdit,
  onDuplicate,
  onDelete,
}: {
  events: readonly Event[];
  onAdd: () => void;
  onEdit: (event: Event) => void;
  onDuplicate: (event: Event) => void;
  onDelete: (event: Event) => void;
}) {
  const { t } = useTranslation();
  const [highlightDate, setHighlightDate] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function pick(date: string) {
    const first = events.find((event) => event.date === date);
    if (!first) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document
      .getElementById(eventCardId(first.id))
      ?.scrollIntoView?.({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    setHighlightDate(date);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setHighlightDate(null), HIGHLIGHT_MS);
  }

  return (
    <div className="space-y-6">
      <JourneyStrip journey={buildJourney(events)} onPick={pick} />
      <section aria-label={t('events.list.label')} className="@container">
        <ul className="grid gap-6 @min-[480px]:grid-cols-2 @min-[720px]:grid-cols-3">
          {events.map((event) => (
            <li key={event.id} className="flex flex-col">
              <EventCard
                event={event}
                highlighted={event.date === highlightDate}
                onEdit={() => onEdit(event)}
                onDuplicate={() => onDuplicate(event)}
                onDelete={() => onDelete(event)}
              />
            </li>
          ))}
          {events.length < LIMITS.eventsPerWedding && (
            <li className="flex flex-col">
              <button
                type="button"
                onClick={onAdd}
                className={`group flex min-h-48 flex-1 cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-silver p-6 text-ink-secondary transition-colors hover:border-burgundy hover:bg-white hover:text-burgundy ${focusRing}`}
              >
                <span className="flex size-12 items-center justify-center rounded-full bg-stone-frame text-burgundy">
                  <Plus aria-hidden="true" className="size-6" strokeWidth={1.75} />
                </span>
                <span className="text-sm font-medium">{t('events.card.add')}</span>
              </button>
            </li>
          )}
        </ul>
      </section>
    </div>
  );
}
