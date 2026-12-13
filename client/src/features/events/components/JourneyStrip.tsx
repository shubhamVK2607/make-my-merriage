// The journey strip above the grid (owner's grid design): one dot on a line for each date that has an event, the
// gap in days between dots, "N days to go" for the first coming date and a "N need details" chip when needed.
// Past dots are grey, the next one is filled burgundy and later ones are outlined. Choosing a date scrolls to its
// card and highlights it for a moment (the page does that, see EventsGrid).
import { formatShortDate } from '@/lib/format';
import { useTranslation } from 'react-i18next';
import type { Journey } from '../journey';
import { focusRing } from '../styles';

export function JourneyStrip({
  journey,
  onPick,
}: {
  journey: Journey;
  onPick: (date: string) => void;
}) {
  const { t } = useTranslation();
  const { dots, daysToGo, needDetails } = journey;
  return (
    <section
      aria-label={t('events.journey.label')}
      className="rounded-xl border border-card-border bg-white p-5 shadow-sm"
    >
      {(daysToGo !== null || needDetails > 0) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          {daysToGo !== null ? (
            <p className="text-sm font-semibold text-burgundy">
              {daysToGo === 0
                ? t('events.journey.today')
                : t('events.journey.daysToGo', { count: daysToGo })}
            </p>
          ) : (
            <span />
          )}
          {needDetails > 0 && (
            <span className="inline-flex items-center gap-2 rounded-full bg-stone-frame px-3 py-1 text-xs font-medium text-ink-secondary">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-burgundy" />
              {t('events.journey.needDetails', { count: needDetails })}
            </span>
          )}
        </div>
      )}
      <ol className="flex items-start overflow-x-auto pb-1">
        {dots.map((dot) => (
          <li
            key={dot.date}
            className={dot.gapDays === null ? 'flex shrink-0' : 'flex min-w-24 flex-1'}
          >
            {dot.gapDays !== null && (
              <div className="flex-1 pt-[5px]">
                <div
                  aria-hidden="true"
                  className={`h-0.5 w-full ${dot.past ? 'bg-silver' : 'bg-burgundy/40'}`}
                />
                <p className="mt-1.5 text-center text-xs text-ink-secondary">
                  {t('events.journey.gap', { count: dot.gapDays })}
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={() => onPick(dot.date)}
              aria-label={t('events.journey.goTo', { date: formatShortDate(dot.date) })}
              className={`flex w-16 shrink-0 cursor-pointer flex-col items-center gap-1.5 rounded-lg pb-1 ${focusRing}`}
            >
              <span
                aria-hidden="true"
                className={`size-3 rounded-full ${
                  dot.past
                    ? 'bg-silver'
                    : dot.next
                      ? 'bg-burgundy ring-4 ring-burgundy/15'
                      : 'border-2 border-burgundy bg-white'
                }`}
              />
              <span
                aria-hidden="true"
                className={`text-xs font-medium whitespace-nowrap ${
                  dot.past ? 'text-ink-secondary' : 'text-ink'
                }`}
              >
                {formatShortDate(dot.date)}
              </span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
