// The inline form to add or edit one schedule item (Stitch "Event detail - Adding item inline" and "Item field
// errors", plan events.md 2.4): Time, Title, Note · Optional, then Cancel and Save item. The values are checked
// with the shared `scheduleItemSchema`. While saving, the fields are read-only and the button says "Saving...";
// when the save failed, a red line under the form says so and everything typed stays.
// A white card with the burgundy top border, like the info cards (no flat grey card).
import { useEffect, useId } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { EVENT, scheduleItemSchema, type ScheduleItemInput } from '@mmm/shared';
import { useForm, type Resolver } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Spinner } from '@/components/Spinner';
import { TextField } from '@/components/TextField';
import { EMPTY_SCHEDULE_VALUES, valuesToItem, type ScheduleFormValues } from '../schedule';
import { smallBusyPrimaryButton, smallPrimaryButton, smallSecondaryButton } from '../styles';

const resolver = zodResolver(scheduleItemSchema) as unknown as Resolver<ScheduleFormValues>;

/** The numbers the item messages mention, from `shared/src/constants.ts`. */
const SCHEDULE_VALIDATION_VALUES = {
  scheduleTitleMax: EVENT.scheduleTitleMaxLength,
  scheduleNoteMax: EVENT.scheduleNoteMaxLength,
};

export function ScheduleItemForm({
  initial = EMPTY_SCHEDULE_VALUES,
  busy,
  failed,
  onSave,
  onCancel,
}: {
  initial?: ScheduleFormValues;
  busy: boolean;
  failed: boolean;
  onSave: (item: ScheduleItemInput) => void;
  onCancel: () => void;
}) {
  const { t } = useTranslation();
  const id = useId();
  const {
    register,
    handleSubmit,
    getValues,
    setFocus,
    formState: { errors },
  } = useForm<ScheduleFormValues>({ resolver, defaultValues: initial });

  // The time field gets focus when the form opens.
  useEffect(() => setFocus('time'), [setFocus]);

  const errorOf = (name: keyof ScheduleFormValues) => {
    const message = errors[name]?.message;
    return message ? t(message, SCHEDULE_VALIDATION_VALUES) : undefined;
  };

  return (
    <form
      noValidate
      aria-label={t('events.schedule.formLabel')}
      aria-busy={busy}
      onSubmit={(event) =>
        // The schema checks the values; the item is built from what was typed (valuesToItem).
        void handleSubmit(() => {
          if (!busy) onSave(valuesToItem(getValues()));
        })(event)
      }
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !busy) {
          event.preventDefault();
          onCancel();
        }
      }}
      className="rounded-xl border border-card-border border-t-[3px] border-t-burgundy bg-white p-5 shadow-md"
    >
      <div className="grid items-start gap-4 tablet:grid-cols-2 desktop:grid-cols-[minmax(0,200px)_minmax(0,1fr)_minmax(0,1fr)]">
        <TextField
          id={`${id}-time`}
          type="time"
          label={t('events.schedule.time')}
          readOnly={busy}
          error={errorOf('time')}
          {...register('time')}
        />
        <TextField
          id={`${id}-title`}
          label={t('events.schedule.titleLabel')}
          placeholder={t('events.schedule.titlePlaceholder')}
          autoComplete="off"
          maxLength={EVENT.scheduleTitleMaxLength}
          readOnly={busy}
          error={errorOf('title')}
          {...register('title')}
        />
        <div className="tablet:col-span-2 desktop:col-span-1">
          <TextField
            id={`${id}-note`}
            label={t('events.schedule.note')}
            labelAction={
              <span className="text-xs font-medium text-ink-secondary">
                {t('events.form.optional')}
              </span>
            }
            placeholder={t('events.schedule.notePlaceholder')}
            autoComplete="off"
            maxLength={EVENT.scheduleNoteMaxLength}
            readOnly={busy}
            error={errorOf('note')}
            {...register('note')}
          />
        </div>
      </div>
      {failed && (
        <p role="alert" className="mt-4 text-[13px] font-medium text-error-dark">
          {t('events.schedule.failed')}
        </p>
      )}
      <div className="mt-5 flex justify-end gap-3">
        <button type="button" onClick={onCancel} disabled={busy} className={smallSecondaryButton}>
          {t('events.schedule.cancel')}
        </button>
        <button
          type="submit"
          disabled={busy}
          className={busy ? smallBusyPrimaryButton : smallPrimaryButton}
        >
          {busy && <Spinner className="size-4" />}
          <span>{t(busy ? 'events.schedule.saving' : 'events.schedule.save')}</span>
        </button>
      </div>
    </form>
  );
}
