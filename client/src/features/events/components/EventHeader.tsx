// The top of the event page (plan events.md 2.4, owner's change after the final design): one white card with a
// 3 px burgundy top border. Left: the name, the description in grey. Right: Edit, Duplicate and Delete (red text).
// Under them, chips: date with the weekday, time with how long it lasts, the dress code (only when set), and the
// "Needs date and venue" pill when it applies. Duplicate shows a spinner while the copy is made.
import type { Event } from '@mmm/shared';
import { CalendarDays, Clock, Copy, Pencil, Shirt, Trash, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Spinner } from '@/components/Spinner';
import { formatLongDate, formatTimeRange, formatWeekday } from '@/lib/format';
import { useDurationText } from '../duration';
import { headerButton, headerDangerButton } from '../styles';
import { NeedsDetailsPill } from './NeedsDetailsPill';

function Chip({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <li className="inline-flex items-center gap-2 rounded-full bg-stone-frame px-3 py-1.5 text-sm text-ink">
      <Icon aria-hidden="true" className="size-4 shrink-0 text-burgundy" strokeWidth={1.75} />
      <span className="min-w-0 break-words">{children}</span>
    </li>
  );
}

export function EventHeader({
  event,
  onEdit,
  onDuplicate,
  onDelete,
  duplicating,
}: {
  event: Event;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  duplicating: boolean;
}) {
  const { t } = useTranslation();
  const durationText = useDurationText();
  const time = formatTimeRange(event.startTime, event.endTime);

  return (
    <section
      aria-label={t('events.detail.label')}
      className="rounded-xl border border-card-border border-t-[3px] border-t-burgundy bg-white p-6 shadow-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div className="min-w-0 flex-1 basis-80">
          <h1 className="font-display text-[32px] leading-10 font-semibold tracking-tight break-words text-ink">
            {event.name}
          </h1>
          {event.description && (
            <p className="mt-2 max-w-2xl text-base whitespace-pre-line break-words text-ink-secondary">
              {event.description}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={onEdit} className={headerButton}>
            <Pencil aria-hidden="true" className="size-4" strokeWidth={2} />
            <span>{t('events.detail.edit')}</span>
          </button>
          <button
            type="button"
            onClick={onDuplicate}
            disabled={duplicating}
            aria-busy={duplicating || undefined}
            className={headerButton}
          >
            {duplicating ? (
              <Spinner className="size-4" />
            ) : (
              <Copy aria-hidden="true" className="size-4" strokeWidth={2} />
            )}
            <span>{t('events.detail.duplicate')}</span>
          </button>
          <button type="button" onClick={onDelete} className={headerDangerButton}>
            <Trash aria-hidden="true" className="size-4" strokeWidth={2} />
            <span>{t('events.detail.delete')}</span>
          </button>
        </div>
      </div>

      <ul
        aria-label={t('events.detail.chipsLabel')}
        className="mt-5 flex flex-wrap items-center gap-2"
      >
        <Chip icon={CalendarDays}>
          {t('events.detail.dateChip', {
            weekday: formatWeekday(event.date),
            date: formatLongDate(event.date),
          })}
        </Chip>
        <Chip icon={Clock}>
          {event.endTime
            ? t('events.detail.timeChip', {
                time,
                duration: durationText(event.startTime, event.endTime),
              })
            : time}
        </Chip>
        {event.dressCode && (
          <Chip icon={Shirt}>{t('events.detail.dressCodeChip', { value: event.dressCode })}</Chip>
        )}
        {event.needsDetails && (
          <li>
            <NeedsDetailsPill />
          </li>
        )}
      </ul>
    </section>
  );
}
