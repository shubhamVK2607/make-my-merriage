// One event at /app/events/:id (plan events.md 2.4, owner's change after the final design): the back link, a white
// header card (name, description, Edit / Duplicate / Delete, chips), then two columns of equal height: the Schedule
// card on the left and the Venue card on the right (one column on small screens). Edit opens the same side panel
// as Add event; Delete asks first; Duplicate makes "Haldi (copy)" and opens it.
// States: the skeleton while loading, the error card (as on the list) when it cannot be read, and "Event not
// found" for a deleted event, another wedding's event or an address with no real id. The event is read again
// every 30 seconds and on tab focus (useEvent).
import { useState } from 'react';
import { LIMITS, type Event } from '@mmm/shared';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { Alert } from '@/components/Alert';
import { ApiError } from '@/lib/apiFetch';
import { DeleteEventDialog } from './components/DeleteEventDialog';
import { EventDetailSkeleton } from './components/EventDetailSkeleton';
import { EventFormPanel } from './components/EventFormPanel';
import { EventHeader } from './components/EventHeader';
import { EventNotFound } from './components/EventNotFound';
import { LoadErrorCard } from './components/EventsStates';
import { ScheduleCard } from './components/ScheduleCard';
import { VenueCard } from './components/VenueCard';
import { isEventNotFound, useEvent } from './hooks/useEvent';
import { useDuplicateEvent } from './hooks/useDuplicateEvent';
import { focusRing } from './styles';

/** The panel is mounted while open and while sliding out. A new `key` on each open starts from the saved event. */
type PanelState = { key: number; open: boolean } | null;
type DuplicateNote = 'limit' | 'failed' | null;

function BackLink() {
  const { t } = useTranslation();
  return (
    <Link
      to="/app/events"
      className={`inline-flex items-center gap-1.5 rounded text-sm font-medium text-ink-secondary transition-colors hover:text-burgundy ${focusRing}`}
    >
      <ArrowLeft aria-hidden="true" className="size-[18px]" strokeWidth={1.75} />
      <span>{t('events.detail.back')}</span>
    </Link>
  );
}

export function EventDetailPage() {
  const { id = '' } = useParams();
  // A new id (for example after Duplicate) starts a fresh page: no panel, dialog or form left open.
  return <EventDetail key={id} id={id} />;
}

function EventDetail({ id }: { id: string }) {
  const query = useEvent(id);
  const event = query.data;

  if (isEventNotFound(query.error)) return <EventNotFound />;

  if (!event) {
    return (
      <div className="max-w-[1120px] space-y-6">
        <BackLink />
        {query.isError ? (
          <LoadErrorCard onRetry={() => void query.refetch()} retrying={query.isFetching} />
        ) : (
          <EventDetailSkeleton />
        )}
      </div>
    );
  }

  return <EventView event={event} onGone={() => void query.refetch()} />;
}

/** `onGone`: a change answered NOT_FOUND, so the event is read again and the page shows "Event not found". */
function EventView({ event, onGone }: { event: Event; onGone: () => void }) {
  const { t } = useTranslation();
  const duplicate = useDuplicateEvent();
  const [panel, setPanel] = useState<PanelState>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [duplicateNote, setDuplicateNote] = useState<DuplicateNote>(null);

  async function duplicateEvent() {
    if (duplicate.isPending) return;
    setDuplicateNote(null);
    try {
      await duplicate.mutateAsync(event.id);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.code === 'NOT_LOGGED_IN') return;
        if (err.code === 'NOT_FOUND') return onGone();
        if (err.code === 'LIMIT_REACHED') return setDuplicateNote('limit');
      }
      setDuplicateNote('failed');
    }
  }

  return (
    <div className="max-w-[1120px] space-y-6">
      <BackLink />

      <EventHeader
        event={event}
        onEdit={() => {
          setDuplicateNote(null);
          setPanel((current) => ({ key: (current?.key ?? 0) + 1, open: true }));
        }}
        onDuplicate={() => void duplicateEvent()}
        onDelete={() => setDeleteOpen(true)}
        duplicating={duplicate.isPending}
      />
      {duplicateNote && (
        <Alert tone="error">
          {duplicateNote === 'limit'
            ? t('events.detail.duplicateLimit', { limit: LIMITS.eventsPerWedding })
            : t('events.detail.duplicateFailed')}
        </Alert>
      )}

      {/* Both cards are grid items, so they end at the same height. */}
      <div className="grid items-stretch gap-6 desktop:grid-cols-[minmax(0,1fr)_minmax(0,360px)]">
        <ScheduleCard event={event} onGone={onGone} />
        <VenueCard event={event} />
      </div>

      {panel && (
        <EventFormPanel
          key={panel.key}
          event={event}
          open={panel.open}
          onClose={() => setPanel((current) => current && { ...current, open: false })}
          onClosed={() => setPanel(null)}
          onNotFound={onGone}
        />
      )}
      <DeleteEventDialog
        event={event}
        open={deleteOpen}
        onRequestClose={() => setDeleteOpen(false)}
      />
    </div>
  );
}
