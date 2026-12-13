// The events list at /app/events (plan events.md 2.2, owner's grid design): a plain header with Add Mithila
// events and Add event, grey notices, then the skeleton, the error card, the empty card or the journey strip and
// the grid of cards. Add event (header or the Add card) and a card's Edit open the side panel (plan 2.3), which
// lives in page memory and has no address. A card's Duplicate and Delete work as on the detail page.
import { useState } from 'react';
import { LIMITS, type Event } from '@mmm/shared';
import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/Alert';
import { ApiError } from '@/lib/apiFetch';
import { DeleteEventDialog } from './components/DeleteEventDialog';
import { EventFormPanel } from './components/EventFormPanel';
import { EventsHeader } from './components/EventsHeader';
import { EventsEmpty, EventsSkeleton, LoadErrorCard } from './components/EventsStates';
import { EventsGrid } from './components/EventsGrid';
import { useApplyTemplate } from './hooks/useApplyTemplate';
import { useDuplicateEvent } from './hooks/useDuplicateEvent';
import { useEvents } from './hooks/useEvents';

type TemplateNote = 'allExist' | 'wouldPassLimit' | 'failed' | null;
type DuplicateNote = 'limit' | 'failed' | null;

/**
 * The panel is mounted while open and while sliding out. A new `key` on each open starts a fresh form: empty,
 * or (with `event`) filled from the event being edited.
 */
type PanelState = { key: number; open: boolean; event?: Event } | null;

/** The event being deleted stays here while the dialog closes, even after it has left the list. */
type DeleteState = { event: Event; open: boolean } | null;

export function EventsPage() {
  const { t } = useTranslation();
  const events = useEvents();
  const template = useApplyTemplate();
  const duplicate = useDuplicateEvent();
  const [panel, setPanel] = useState<PanelState>(null);
  const [templateNote, setTemplateNote] = useState<TemplateNote>(null);
  const [duplicateNote, setDuplicateNote] = useState<DuplicateNote>(null);
  const [deleting, setDeleting] = useState<DeleteState>(null);
  /** Read out by screen readers after the template added events ("11 events added"). */
  const [announcement, setAnnouncement] = useState('');

  const list = events.data;
  const atLimit = (list?.length ?? 0) >= LIMITS.eventsPerWedding;

  function openPanel(event?: Event) {
    setTemplateNote(null);
    setDuplicateNote(null);
    setPanel((current) => ({ key: (current?.key ?? 0) + 1, open: true, event }));
  }
  const openAdd = () => openPanel();

  async function duplicateEvent(event: Event) {
    if (duplicate.isPending) return;
    setTemplateNote(null);
    setDuplicateNote(null);
    try {
      await duplicate.mutateAsync(event.id);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.code === 'NOT_LOGGED_IN') return;
        if (err.code === 'NOT_FOUND') return void events.refetch();
        if (err.code === 'LIMIT_REACHED') return setDuplicateNote('limit');
      }
      setDuplicateNote('failed');
    }
  }

  async function applyTemplate() {
    if (template.isPending) return;
    setTemplateNote(null);
    setAnnouncement('');
    try {
      const result = await template.mutateAsync();
      if (result.created.length === 0) setTemplateNote('allExist');
      else setAnnouncement(t('events.template.added', { count: result.created.length }));
    } catch (err) {
      if (err instanceof ApiError && err.code === 'NOT_LOGGED_IN') return;
      setTemplateNote(
        err instanceof ApiError && err.code === 'LIMIT_REACHED' ? 'wouldPassLimit' : 'failed',
      );
    }
  }

  let content;
  if (list && list.length > 0)
    content = (
      <EventsGrid
        events={list}
        onAdd={openAdd}
        onEdit={openPanel}
        onDuplicate={(event) => void duplicateEvent(event)}
        onDelete={(event) => setDeleting({ event, open: true })}
      />
    );
  else if (list)
    content = (
      <EventsEmpty
        onAdd={openAdd}
        onTemplate={() => void applyTemplate()}
        templateBusy={template.isPending}
      />
    );
  else if (events.isError)
    content = <LoadErrorCard onRetry={() => void events.refetch()} retrying={events.isFetching} />;
  else content = <EventsSkeleton />;

  const limit = LIMITS.eventsPerWedding;
  const notice =
    list && atLimit
      ? t('events.limit.reached', { limit })
      : templateNote === 'allExist'
        ? t('events.template.allExist')
        : templateNote === 'wouldPassLimit'
          ? t('events.template.wouldPassLimit', { limit })
          : null;

  return (
    <div className="max-w-[1120px] space-y-8">
      <EventsHeader
        onAdd={openAdd}
        onTemplate={() => void applyTemplate()}
        atLimit={Boolean(list) && atLimit}
        templateBusy={template.isPending}
      />

      {/* Always on the page, so screen readers read a notice when it appears. */}
      <div role="status" className="empty:hidden">
        {notice && <Alert tone="notice">{notice}</Alert>}
      </div>
      <p role="status" className="sr-only">
        {announcement}
      </p>
      {templateNote === 'failed' && <Alert tone="error">{t('events.template.failed')}</Alert>}
      {duplicateNote && (
        <Alert tone="error">
          {duplicateNote === 'limit'
            ? t('events.detail.duplicateLimit', { limit })
            : t('events.detail.duplicateFailed')}
        </Alert>
      )}

      {content}

      {panel && (
        <EventFormPanel
          key={panel.key}
          event={panel.event}
          open={panel.open}
          onClose={() => setPanel((current) => current && { ...current, open: false })}
          onClosed={() => setPanel(null)}
          onNotFound={() => void events.refetch()}
        />
      )}
      {deleting && (
        <DeleteEventDialog
          event={deleting.event}
          open={deleting.open}
          onRequestClose={() => setDeleting((current) => current && { ...current, open: false })}
          onDeleted={() => setDeleting((current) => current && { ...current, open: false })}
        />
      )}
    </div>
  );
}
