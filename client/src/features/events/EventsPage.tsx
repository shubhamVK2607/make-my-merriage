// The events list at /app/events (plan events.md 2.2, Stitch "Events" frames): the couple banner, the header
// with Add Mithila events and Add event, grey notices, then the skeleton, the error card, the empty card or the
// timeline. Add event opens the side panel (plan 2.3), which lives in page memory and has no address.
import { useState } from 'react';
import { LIMITS } from '@mmm/shared';
import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/Alert';
import { ApiError } from '@/lib/apiFetch';
import { EventFormPanel } from './components/EventFormPanel';
import { EventsHeader } from './components/EventsHeader';
import { EventsEmpty, EventsSkeleton, LoadErrorCard } from './components/EventsStates';
import { EventsTimeline } from './components/EventsTimeline';
import { WeddingBanner } from './components/WeddingBanner';
import { useApplyTemplate } from './hooks/useApplyTemplate';
import { useEvents } from './hooks/useEvents';

type TemplateNote = 'allExist' | 'wouldPassLimit' | 'failed' | null;

/** The panel is mounted while open and while sliding out. A new `key` on each open starts an empty form. */
type PanelState = { key: number; open: boolean } | null;

export function EventsPage() {
  const { t } = useTranslation();
  const events = useEvents();
  const template = useApplyTemplate();
  const [panel, setPanel] = useState<PanelState>(null);
  const [templateNote, setTemplateNote] = useState<TemplateNote>(null);
  /** Read out by screen readers after the template added events ("11 events added"). */
  const [announcement, setAnnouncement] = useState('');

  const list = events.data;
  const atLimit = (list?.length ?? 0) >= LIMITS.eventsPerWedding;

  function openAdd() {
    setTemplateNote(null);
    setPanel((current) => ({ key: (current?.key ?? 0) + 1, open: true }));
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
  if (list && list.length > 0) content = <EventsTimeline events={list} />;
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
      <WeddingBanner />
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

      {content}

      {panel && (
        <EventFormPanel
          key={panel.key}
          open={panel.open}
          onClose={() => setPanel((current) => current && { ...current, open: false })}
          onClosed={() => setPanel(null)}
        />
      )}
    </div>
  );
}
