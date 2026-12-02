// Step 1, "Your wedding": both names, the date (native date picker) and the city (plan setup.md 2.3).
// A past date shows a grey notice but does not block.
import { isRealDate, WEDDING } from '@mmm/shared';
import { MapPin } from 'lucide-react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/Alert';
import { TextField } from '@/components/TextField';
import { daysFromToday } from '@/lib/format';
import { VALIDATION_VALUES, type SetupField, type SetupValues } from '../setupForm';

export function StepWedding() {
  const { t } = useTranslation();
  const {
    register,
    trigger,
    getFieldState,
    formState: { errors },
  } = useFormContext<SetupValues>();

  const date = useWatch<SetupValues, 'date'>({ name: 'date' });
  const past = isRealDate(date) && daysFromToday(date) < 0;

  // Once a field shows an error, it is checked again as the person types, so the error goes away.
  const field = (name: SetupField) =>
    register(name, {
      onChange: () => {
        if (getFieldState(name).error) void trigger(name);
      },
    });
  const errorOf = (name: SetupField) => {
    const message = errors[name]?.message;
    return message ? t(message, VALIDATION_VALUES) : undefined;
  };

  return (
    <div className="flex flex-col gap-4">
      <TextField
        id="setup-bride"
        label={t('weddingSetup.wedding.bride')}
        placeholder={t('weddingSetup.wedding.bridePlaceholder')}
        autoComplete="off"
        error={errorOf('brideName')}
        {...field('brideName')}
      />
      <TextField
        id="setup-groom"
        label={t('weddingSetup.wedding.groom')}
        placeholder={t('weddingSetup.wedding.groomPlaceholder')}
        autoComplete="off"
        error={errorOf('groomName')}
        {...field('groomName')}
      />
      <TextField
        id="setup-date"
        type="date"
        label={t('weddingSetup.wedding.date')}
        min={`${WEDDING.firstYear}-01-01`}
        max={`${WEDDING.lastYear}-12-31`}
        hint={t('weddingSetup.wedding.dateHint')}
        error={errorOf('date')}
        below={
          // Always on the page, so screen readers read the notice when it appears.
          <div role="status" className="mt-2 empty:hidden">
            {past && <Alert tone="notice">{t('weddingSetup.wedding.pastDate')}</Alert>}
          </div>
        }
        {...field('date')}
      />
      <TextField
        id="setup-city"
        label={t('weddingSetup.wedding.city')}
        placeholder={t('weddingSetup.wedding.cityPlaceholder')}
        autoComplete="address-level2"
        error={errorOf('city')}
        trailing={
          <MapPin
            aria-hidden="true"
            className="pointer-events-none absolute right-3.5 size-[18px] text-ink-secondary"
            strokeWidth={1.75}
          />
        }
        {...field('city')}
      />
    </div>
  );
}
