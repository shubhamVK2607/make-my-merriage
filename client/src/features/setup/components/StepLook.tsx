// Step 3, "Pick a look": the theme cards and an optional welcome message for guests (plan setup.md 2.5).
import { WEDDING, type Theme } from '@mmm/shared';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { VALIDATION_VALUES, type SetupValues } from '../setupForm';
import { ThemeCards } from './ThemeCards';

interface StepLookProps {
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  busy: boolean;
}

export function StepLook({ theme, onThemeChange, busy }: StepLookProps) {
  const { t } = useTranslation();
  const {
    register,
    formState: { errors },
  } = useFormContext<SetupValues>();
  const length = useWatch<SetupValues, 'welcomeMessage'>({ name: 'welcomeMessage' }).length;
  const error = errors.welcomeMessage?.message;

  return (
    <div className="flex flex-col gap-6">
      <ThemeCards value={theme} onChange={onThemeChange} disabled={busy} />

      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <label htmlFor="setup-welcome" className="text-[13px] font-medium text-ink">
            {t('weddingSetup.look.welcome')}
          </label>
          <span className="text-xs text-ink-secondary">{t('weddingSetup.look.optional')}</span>
        </div>
        <textarea
          id="setup-welcome"
          rows={3}
          maxLength={WEDDING.welcomeMessageMaxLength}
          readOnly={busy}
          placeholder={t('weddingSetup.look.welcomePlaceholder')}
          aria-describedby="setup-welcome-count"
          aria-invalid={error ? true : undefined}
          className={`w-full resize-none rounded-[10px] border p-3 text-base text-ink transition-colors placeholder:text-ink-secondary/70 focus:outline-hidden tablet:text-sm ${
            error
              ? 'border-error focus:ring-2 focus:ring-error'
              : 'border-card-border focus:border-burgundy focus:ring-1 focus:ring-burgundy'
          } ${busy ? 'cursor-not-allowed bg-stone' : 'bg-white'}`}
          {...register('welcomeMessage')}
        />
        <div className="mt-1 flex items-start justify-between gap-2">
          <p className="text-[13px] text-error">{error && t(error, VALIDATION_VALUES)}</p>
          <span id="setup-welcome-count" className="shrink-0 text-xs text-ink-secondary">
            {t('weddingSetup.look.counter', {
              count: length,
              max: WEDDING.welcomeMessageMaxLength,
            })}
          </span>
        </div>
      </div>
    </div>
  );
}
