// The event's schedule (Stitch "Event detail - Schedule empty / filled / Adding item inline / Item field errors",
// plan events.md 2.4): "Schedule", a pill with the count and Add item, then the items in time order as white rows
// on a 2 px burgundy line with a dot each. Each row has Edit item and Delete item.
// - Add item opens one form above the list; Edit item turns that row into the same form. One form at a time.
// - Every save sends the whole list (PUT .../schedule). Delete item asks first (answer 9).
// - At 30 items Add item is disabled with a grey line.
// Rows do not move (plan 2.7): on hover or keyboard focus the border turns burgundy, the shadow grows and the dot
// grows a little (not with "reduce motion").
import { useState } from 'react';
import { LIMITS, type Event, type ScheduleItem, type ScheduleItemInput } from '@mmm/shared';
import { Clock, Pencil, Plus, Trash } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { ApiError } from '@/lib/apiFetch';
import { formatTime } from '@/lib/format';
import { useSaveSchedule } from '../hooks/useSaveSchedule';
import { itemToValues, withItemAdded, withItemRemoved, withItemReplaced } from '../schedule';
import { iconButton, primaryButton, smallPrimaryButton } from '../styles';
import { ScheduleItemForm } from './ScheduleItemForm';

type OpenForm = { mode: 'add' } | { mode: 'edit'; item: ScheduleItem } | null;
/** The dialog stays mounted while it fades out, then the page drops it. */
type DeleteTarget = { item: ScheduleItem; open: boolean } | null;

const rowClass = [
  'flex flex-wrap items-start gap-x-6 gap-y-1 rounded-xl border border-card-border bg-white py-4 pr-3 pl-5 shadow-sm',
  'transition-[box-shadow,border-color] duration-150 ease-out',
  'group-hover:border-burgundy group-hover:shadow-md group-focus-within:border-burgundy group-focus-within:shadow-md',
].join(' ');

const dotClass = [
  // The dot sits on the line: 6 px (half the dot) + 24 px padding + 1 px (half the line).
  'absolute top-[22px] -left-[31px] size-3 rounded-full bg-burgundy ring-4 ring-white',
  'transition-transform duration-150 ease-out',
  'motion-safe:group-hover:scale-125 motion-safe:group-focus-within:scale-125',
].join(' ');

export function ScheduleCard({ event, onGone }: { event: Event; onGone: () => void }) {
  const { t } = useTranslation();
  const formSave = useSaveSchedule(event.id);
  const deleteSave = useSaveSchedule(event.id);
  const [form, setForm] = useState<OpenForm>(null);
  const [formFailed, setFormFailed] = useState(false);
  const [deleting, setDeleting] = useState<DeleteTarget>(null);
  const [deleteFailed, setDeleteFailed] = useState(false);

  const items = event.schedule;
  const atLimit = items.length >= LIMITS.scheduleItemsPerEvent;
  // The item being edited is no longer in the list (the 30-second refresh brought someone else's save, which gives
  // every item a new id): the form stays open above the list, and saving it adds the item (withItemReplaced).
  const editedItemGone = form?.mode === 'edit' && !items.some((item) => item.id === form.item.id);
  const formAboveList = form?.mode === 'add' || editedItemGone;

  /** True when the failure was handled here (logged out, or the event is gone); false for "try again". */
  function handled(err: unknown): boolean {
    if (!(err instanceof ApiError)) return false;
    // Logged out: the login guard takes over.
    if (err.code === 'NOT_LOGGED_IN') return true;
    if (err.code === 'NOT_FOUND') {
      onGone();
      return true;
    }
    return false;
  }

  function openForm(next: OpenForm) {
    setFormFailed(false);
    setForm(next);
  }

  async function saveItem(item: ScheduleItemInput) {
    if (!form) return;
    setFormFailed(false);
    const list =
      form.mode === 'add'
        ? withItemAdded(items, item)
        : withItemReplaced(items, form.item.id, item);
    try {
      await formSave.mutateAsync(list);
      setForm(null);
    } catch (err) {
      if (!handled(err)) setFormFailed(true);
    }
  }

  async function confirmDelete() {
    if (!deleting || deleteSave.isPending) return;
    setDeleteFailed(false);
    try {
      await deleteSave.mutateAsync(withItemRemoved(items, deleting.item.id));
      setDeleting((current) => current && { ...current, open: false });
    } catch (err) {
      if (!handled(err)) setDeleteFailed(true);
    }
  }

  const itemForm = (initial?: ScheduleItem) => (
    <ScheduleItemForm
      initial={initial ? itemToValues(initial) : undefined}
      busy={formSave.isPending}
      failed={formFailed}
      onSave={(item) => void saveItem(item)}
      onCancel={() => setForm(null)}
    />
  );

  return (
    <section
      aria-labelledby="schedule-title"
      className="min-w-0 rounded-xl border border-card-border bg-white p-6 shadow-sm"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h2 id="schedule-title" className="text-lg leading-6 font-semibold text-ink">
            {t('events.schedule.title')}
          </h2>
          {items.length > 0 && (
            <span className="rounded-full bg-stone-frame px-2.5 py-0.5 text-xs font-semibold text-ink-secondary">
              {t('events.schedule.count', { count: items.length })}
            </span>
          )}
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={() => openForm({ mode: 'add' })}
            disabled={atLimit || form?.mode === 'add'}
            className={smallPrimaryButton}
          >
            <Plus aria-hidden="true" className="size-4" strokeWidth={2} />
            <span>{t('events.schedule.add')}</span>
          </button>
        )}
      </div>

      {atLimit && (
        <p className="mb-4 text-[13px] text-ink-secondary">
          {t('events.schedule.limit', { limit: LIMITS.scheduleItemsPerEvent })}
        </p>
      )}

      {formAboveList && (
        <div className="mb-6">{itemForm(form?.mode === 'edit' ? form.item : undefined)}</div>
      )}

      {items.length === 0 && !formAboveList && (
        <div className="flex flex-col items-center py-10 text-center">
          <div className="mb-5 flex size-16 items-center justify-center rounded-full bg-stone-frame">
            <Clock aria-hidden="true" className="size-7 text-burgundy" strokeWidth={1.5} />
          </div>
          <h3 className="text-base font-semibold text-ink">{t('events.schedule.emptyTitle')}</h3>
          <p className="mt-1 text-sm text-ink-secondary">{t('events.schedule.emptyText')}</p>
          <button
            type="button"
            onClick={() => openForm({ mode: 'add' })}
            className={`${primaryButton} mt-6`}
          >
            <Plus aria-hidden="true" className="size-[18px]" strokeWidth={2} />
            <span>{t('events.schedule.add')}</span>
          </button>
        </div>
      )}

      {items.length > 0 && (
        <ol
          aria-label={t('events.schedule.listLabel')}
          className="ml-1.5 space-y-3 border-l-2 border-burgundy pl-6"
        >
          {items.map((item) => (
            <li key={item.id} className="group relative">
              <span aria-hidden="true" className={dotClass} />
              {form?.mode === 'edit' && form.item.id === item.id ? (
                itemForm(item)
              ) : (
                <div className={rowClass}>
                  <span className="w-20 shrink-0 pt-px text-sm font-semibold text-burgundy tabular-nums">
                    {formatTime(item.time)}
                  </span>
                  <div className="min-w-0 flex-1 basis-48">
                    <p className="text-sm font-medium break-words text-ink">{item.title}</p>
                    {item.note && (
                      <p className="mt-0.5 text-[13px] break-words text-ink-secondary">
                        {item.note}
                      </p>
                    )}
                  </div>
                  <div className="-my-1.5 ml-auto flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openForm({ mode: 'edit', item })}
                      aria-label={t('events.schedule.editItem', { title: item.title })}
                      title={t('events.schedule.editItem', { title: item.title })}
                      className={`${iconButton} enabled:hover:text-burgundy`}
                    >
                      <Pencil aria-hidden="true" className="size-[18px]" strokeWidth={1.75} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteFailed(false);
                        setDeleting({ item, open: true });
                      }}
                      aria-label={t('events.schedule.deleteItem', { title: item.title })}
                      title={t('events.schedule.deleteItem', { title: item.title })}
                      className={`${iconButton} enabled:hover:text-error-dark`}
                    >
                      <Trash aria-hidden="true" className="size-[18px]" strokeWidth={1.75} />
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ol>
      )}

      {deleting && (
        <ConfirmDialog
          open={deleting.open}
          title={t('events.schedule.deleteTitle')}
          cancelLabel={t('events.schedule.cancel')}
          confirmLabel={t('events.schedule.deleteConfirm')}
          busyLabel={t('events.schedule.deleting')}
          busy={deleteSave.isPending}
          error={deleteFailed ? t('events.schedule.failed') : null}
          onConfirm={() => void confirmDelete()}
          onRequestClose={() => setDeleting((current) => current && { ...current, open: false })}
          onClosed={() => setDeleting(null)}
        >
          <p>{t('events.schedule.deleteText', { title: deleting.item.title })}</p>
        </ConfirmDialog>
      )}
    </section>
  );
}
