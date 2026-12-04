// The "Add event" and "Edit event" side panel (Stitch "Events - Add panel" frames and "Edit template event",
// plan events.md 2.3). The fields are checked with the shared `createEventSchema`; the server's answers are
// handled as in the plan's table: VALIDATION_ERROR puts each message next to its field, LIMIT_REACHED and
// SERVER_ERROR show a red banner at the top, NOT_FOUND (edit: the event was deleted meanwhile) closes the panel
// and the page shows "Event not found", and everything typed stays. While saving, the fields are read-only and
// Cancel and close are disabled.
// Edit sends only the fields that changed since the panel opened (database document 8), with `null` for an
// emptied optional field; nothing changed closes the panel without asking the server. A template event shows a
// "Usually held at" pill at the top (PRD 10).
import { useId, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  createEventSchema,
  EVENT,
  LIMITS,
  MITHILA_TEMPLATE,
  WEDDING,
  type Event,
} from '@mmm/shared';
import { Link2 } from 'lucide-react';
import { useForm, type Resolver } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/Alert';
import { SidePanel } from '@/components/SidePanel';
import { Spinner } from '@/components/Spinner';
import { TextAreaField } from '@/components/TextAreaField';
import { TextField } from '@/components/TextField';
import { ApiError } from '@/lib/apiFetch';
import {
  changedFields,
  EMPTY_EVENT_VALUES,
  EVENT_FIELDS,
  eventToValues,
  EVENT_VALIDATION_VALUES,
  toEventInput,
  withoutBlanks,
  type EventField,
  type EventFormValues,
} from '../eventForm';
import { useSaveEvent } from '../hooks/useSaveEvent';
import { busyPrimaryButton, primaryButton, secondaryButton } from '../styles';

type Banner = 'server' | 'limit' | null;

// The shared schema checks the values (blank fields left out, see withoutBlanks); the request itself is built
// from the typed values (toEventInput).
const schemaResolver = zodResolver(createEventSchema) as unknown as Resolver<EventFormValues>;
const resolver: Resolver<EventFormValues> = (values, context, options) =>
  schemaResolver(withoutBlanks(values) as EventFormValues, context, options);

export function EventFormPanel({
  event,
  open,
  onClose,
  onClosed,
  onNotFound,
}: {
  /** The event to edit. Without it the panel adds a new event. */
  event?: Event;
  open: boolean;
  onClose: () => void;
  onClosed: () => void;
  /** Edit only: the event was deleted meanwhile. */
  onNotFound?: () => void;
}) {
  const { t } = useTranslation();
  const formId = useId();
  const save = useSaveEvent();
  const busy = save.isPending;
  const [banner, setBanner] = useState<Banner>(null);
  // The event as it was when the panel opened. The changes are worked out against it, so the 30-second refresh
  // of the page never makes the panel send a value back that someone else just changed.
  const [original] = useState(event);
  const usuallyHeldAt = original?.templateKey
    ? MITHILA_TEMPLATE.find((entry) => entry.key === original.templateKey)?.usuallyHeldAt
    : undefined;

  const form = useForm<EventFormValues>({
    resolver,
    defaultValues: original ? eventToValues(original) : EMPTY_EVENT_VALUES,
  });
  const {
    register,
    setError,
    getValues,
    handleSubmit,
    formState: { errors },
  } = form;

  function showSaveError(err: unknown) {
    if (!(err instanceof ApiError)) return setBanner('server');
    switch (err.code) {
      case 'NOT_LOGGED_IN':
        // The query client marks the user as logged out, and the login guard takes over.
        return;
      case 'LIMIT_REACHED':
        return setBanner('limit');
      case 'NOT_FOUND':
        if (!onNotFound) return setBanner('server');
        onClose();
        return onNotFound();
      case 'VALIDATION_ERROR': {
        const issues = Array.isArray(err.details) ? err.details : [];
        const known = issues.filter((issue) => EVENT_FIELDS.includes(issue.field as EventField));
        if (known.length === 0) return setBanner('server');
        known.forEach((issue, index) =>
          setError(
            issue.field as EventField,
            { message: issue.message },
            { shouldFocus: index === 0 },
          ),
        );
        return;
      }
      default:
        return setBanner('server');
    }
  }

  const onSubmit = handleSubmit(async () => {
    if (busy) return;
    setBanner(null);
    try {
      if (original) {
        const changes = changedFields(original, getValues());
        if (Object.keys(changes).length > 0) {
          await save.mutateAsync({ id: original.id, input: changes });
        }
      } else {
        await save.mutateAsync({ input: toEventInput(getValues()) });
      }
      onClose();
    } catch (err) {
      showSaveError(err);
    }
  });

  const errorOf = (name: EventField) => {
    const message = errors[name]?.message;
    return message ? t(message, EVENT_VALIDATION_VALUES) : undefined;
  };
  const optional = (
    <span className="text-xs font-medium text-ink-secondary">{t('events.form.optional')}</span>
  );

  return (
    <SidePanel
      open={open}
      title={t(original ? 'events.form.editTitle' : 'events.form.addTitle')}
      onRequestClose={onClose}
      onClosed={onClosed}
      locked={busy}
      footer={
        <>
          <button type="button" onClick={onClose} disabled={busy} className={secondaryButton}>
            {t('events.form.cancel')}
          </button>
          <button
            type="submit"
            form={formId}
            disabled={busy}
            className={busy ? busyPrimaryButton : primaryButton}
          >
            {busy && <Spinner className="size-[18px]" />}
            <span>{t(busy ? 'events.form.saving' : 'events.form.save')}</span>
          </button>
        </>
      }
    >
      <form
        id={formId}
        noValidate
        aria-busy={busy}
        onSubmit={(event) => void onSubmit(event)}
        className="flex flex-col gap-5"
      >
        {usuallyHeldAt && (
          <p className="w-fit rounded-full bg-stone-frame px-3 py-1 text-[13px] font-medium text-ink-secondary">
            {t(`events.form.usuallyHeldAt.${usuallyHeldAt}`)}
          </p>
        )}
        {banner && (
          <Alert tone="error">
            {banner === 'limit'
              ? t('events.form.limitReached', { limit: LIMITS.eventsPerWedding })
              : t('events.form.serverError')}
          </Alert>
        )}

        <TextField
          id="event-name"
          label={t('events.form.name')}
          placeholder={t('events.form.namePlaceholder')}
          autoComplete="off"
          maxLength={EVENT.nameMaxLength}
          readOnly={busy}
          error={errorOf('name')}
          data-autofocus=""
          {...register('name')}
        />
        <TextField
          id="event-date"
          type="date"
          label={t('events.form.date')}
          min={`${WEDDING.firstYear}-01-01`}
          max={`${WEDDING.lastYear}-12-31`}
          readOnly={busy}
          error={errorOf('date')}
          {...register('date')}
        />
        <div className="grid items-start gap-5 tablet:grid-cols-2 tablet:gap-4">
          <TextField
            id="event-start"
            type="time"
            label={t('events.form.startTime')}
            readOnly={busy}
            error={errorOf('startTime')}
            {...register('startTime', { deps: ['endTime'] })}
          />
          <TextField
            id="event-end"
            type="time"
            label={t('events.form.endTime')}
            labelAction={optional}
            readOnly={busy}
            error={errorOf('endTime')}
            {...register('endTime')}
          />
        </div>
        <TextField
          id="event-venue"
          label={t('events.form.venueName')}
          labelAction={optional}
          placeholder={t('events.form.venuePlaceholder')}
          maxLength={EVENT.venueNameMaxLength}
          readOnly={busy}
          error={errorOf('venueName')}
          {...register('venueName')}
        />
        <TextField
          id="event-address"
          label={t('events.form.address')}
          labelAction={optional}
          placeholder={t('events.form.addressPlaceholder')}
          autoComplete="street-address"
          maxLength={EVENT.addressMaxLength}
          readOnly={busy}
          error={errorOf('address')}
          {...register('address')}
        />
        <TextField
          id="event-map"
          type="url"
          inputMode="url"
          icon={Link2}
          label={t('events.form.mapLink')}
          labelAction={optional}
          placeholder={t('events.form.mapLinkPlaceholder')}
          maxLength={EVENT.mapLinkMaxLength}
          readOnly={busy}
          error={errorOf('mapLink')}
          {...register('mapLink')}
        />
        <TextAreaField
          id="event-description"
          label={t('events.form.description')}
          labelAction={optional}
          placeholder={t('events.form.descriptionPlaceholder')}
          maxLength={EVENT.descriptionMaxLength}
          readOnly={busy}
          error={errorOf('description')}
          {...register('description')}
        />
        <TextField
          id="event-dress"
          label={t('events.form.dressCode')}
          labelAction={optional}
          placeholder={t('events.form.dressCodePlaceholder')}
          maxLength={EVENT.dressCodeMaxLength}
          readOnly={busy}
          error={errorOf('dressCode')}
          {...register('dressCode')}
        />
      </form>
    </SidePanel>
  );
}
