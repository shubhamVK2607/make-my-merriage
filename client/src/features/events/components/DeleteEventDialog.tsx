// "Delete Haldi?" (Stitch "Event detail - Delete confirmation", plan events.md 2.4): the frame's text only, since
// there are no guests yet (plan 2.6: the guests feature adds "12 families are invited..."). After the 204 the page
// moves to the events list (useDeleteEvent). A failed delete keeps the dialog open with a red line.
import { useState } from 'react';
import type { Event } from '@mmm/shared';
import { useTranslation } from 'react-i18next';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { ApiError } from '@/lib/apiFetch';
import { useDeleteEvent } from '../hooks/useDeleteEvent';

export function DeleteEventDialog({
  event,
  open,
  onRequestClose,
  onDeleted,
}: {
  event: Event;
  open: boolean;
  onRequestClose: () => void;
  /** Called after the server deleted the event. The list uses it to close the dialog; the detail page moves away instead. */
  onDeleted?: () => void;
}) {
  const { t } = useTranslation();
  const remove = useDeleteEvent();
  const [failed, setFailed] = useState(false);

  async function confirm() {
    if (remove.isPending) return;
    setFailed(false);
    try {
      await remove.mutateAsync(event.id);
      onDeleted?.();
    } catch (err) {
      // Logged out: the login guard takes over.
      if (!(err instanceof ApiError && err.code === 'NOT_LOGGED_IN')) setFailed(true);
    }
  }

  return (
    <ConfirmDialog
      open={open}
      title={t('events.delete.title', { name: event.name })}
      cancelLabel={t('events.delete.cancel')}
      confirmLabel={t('events.delete.confirm')}
      busyLabel={t('events.delete.deleting')}
      busy={remove.isPending}
      error={failed ? t('events.delete.failed') : null}
      onConfirm={() => void confirm()}
      onRequestClose={onRequestClose}
      onClosed={() => setFailed(false)}
    >
      <p>{t('events.delete.text')}</p>
    </ConfirmDialog>
  );
}
