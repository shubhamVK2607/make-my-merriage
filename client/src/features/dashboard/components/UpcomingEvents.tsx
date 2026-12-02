// The row of upcoming event cards. Four show at once; with more, the arrows scroll the row by one card.
import type { Dashboard } from '@mmm/shared';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { EventCard } from './EventCard';
import { CardLink } from './ui/CardLink';
import { DashCard } from './ui/DashCard';

const VISIBLE = 4;

const arrowClass =
  'flex size-9 items-center justify-center rounded-full border border-card-border bg-white text-ink transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy enabled:cursor-pointer enabled:hover:bg-stone disabled:cursor-not-allowed disabled:opacity-40';

export function UpcomingEvents({
  events,
  phase,
}: {
  events: Dashboard['events'];
  phase: Dashboard['wedding']['phase'];
}) {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const rowRef = useRef<HTMLUListElement>(null);
  const upcoming = events.upcoming;
  const hasArrows = upcoming.length > VISIBLE;
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(hasArrows);

  function updateArrows() {
    const row = rowRef.current;
    if (!row) return;
    setCanPrev(row.scrollLeft > 1);
    setCanNext(row.scrollLeft + row.clientWidth < row.scrollWidth - 1);
  }

  function scrollByCard(direction: 1 | -1) {
    const row = rowRef.current;
    const card = row?.firstElementChild as HTMLElement | null;
    if (!row || !card) return;
    const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
    row.scrollBy({
      left: direction * (card.offsetWidth + gap),
      behavior: reduced ? 'auto' : 'smooth',
    });
  }

  return (
    <section aria-labelledby="dash-events-title">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-3">
          <h2 id="dash-events-title" className="text-lg font-semibold text-ink">
            {t('dashboard.events.title')}
          </h2>
          {upcoming.length > 0 && (
            <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
              {t('dashboard.events.scheduled', { count: upcoming.length })}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <CardLink to="/app/events">{t('dashboard.events.viewAll')} →</CardLink>
          {hasArrows && (
            <div className="flex gap-2">
              <button
                type="button"
                className={arrowClass}
                disabled={!canPrev}
                onClick={() => scrollByCard(-1)}
                aria-label={t('dashboard.events.previous')}
              >
                <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                className={arrowClass}
                disabled={!canNext}
                onClick={() => scrollByCard(1)}
                aria-label={t('dashboard.events.next')}
              >
                <ChevronRight aria-hidden="true" className="size-5" strokeWidth={1.75} />
              </button>
            </div>
          )}
        </div>
      </div>

      {upcoming.length === 0 ? (
        <DashCard>
          <p className="text-sm text-ink-secondary">
            {t(phase === 'after' ? 'dashboard.events.allDone' : 'dashboard.events.empty')}
          </p>
          {phase !== 'after' && (
            <CardLink to="/app/events" variant="solid" className="mt-3">
              {t('dashboard.events.emptyLink')}
            </CardLink>
          )}
        </DashCard>
      ) : (
        <ul
          ref={rowRef}
          onScroll={updateArrows}
          className="-m-1 flex snap-x snap-mandatory gap-4 overflow-x-auto p-1 pb-3 scroll-px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {upcoming.map((event) => (
            <li
              key={event.id}
              className="flex basis-[max(240px,calc((100%-3rem)/4))] shrink-0 snap-start flex-col [&>section]:flex-1"
            >
              <EventCard event={event} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
