// The burgundy top of the event page (Stitch "Event detail - Schedule filled", plan events.md 2.4): the name in
// the display font, the description, the "Needs date and venue" pill, and on the right Edit, Duplicate and
// Delete (white; Delete has red text). Duplicate shows a spinner while the copy is made.
import type { Event } from '@mmm/shared';
import { Copy, Pencil, Trash } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Spinner } from '@/components/Spinner';
import { heroButton } from '../styles';
import { NeedsDetailsPill } from './NeedsDetailsPill';

export function EventHero({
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
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4 rounded-xl bg-linear-135 from-burgundy to-burgundy-dark p-6 text-white shadow-sm tablet:p-8">
      <div className="min-w-0 flex-1 basis-80">
        <h1 className="font-display text-[40px] leading-[48px] font-semibold tracking-tight break-words">
          {event.name}
        </h1>
        {event.description && (
          <p className="mt-2 max-w-2xl text-base whitespace-pre-line break-words text-white/90">
            {event.description}
          </p>
        )}
        {event.needsDetails && (
          <div className="mt-4">
            <NeedsDetailsPill />
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={onEdit} className={`${heroButton} text-burgundy`}>
          <Pencil aria-hidden="true" className="size-4" strokeWidth={2} />
          <span>{t('events.detail.edit')}</span>
        </button>
        <button
          type="button"
          onClick={onDuplicate}
          disabled={duplicating}
          aria-busy={duplicating || undefined}
          className={`${heroButton} text-burgundy`}
        >
          {duplicating ? (
            <Spinner className="size-4" />
          ) : (
            <Copy aria-hidden="true" className="size-4" strokeWidth={2} />
          )}
          <span>{t('events.detail.duplicate')}</span>
        </button>
        <button type="button" onClick={onDelete} className={`${heroButton} text-error-dark`}>
          <Trash aria-hidden="true" className="size-4" strokeWidth={2} />
          <span>{t('events.detail.delete')}</span>
        </button>
      </div>
    </div>
  );
}
