// Step 2, "Your website address": the address field with its check, the email for guest replies, and a
// grey box with an example family link (plan setup.md 2.4).
import { Link2, Mail } from 'lucide-react';
import { useFormContext } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';
import { TextField } from '@/components/TextField';
import type { SetupValues } from '../setupForm';
import type { SlugStatus } from '../slugStatus';
import { SlugField } from './SlugField';

/** The made-up family token in the example link, as in the frames. */
const EXAMPLE_FAMILY_TOKEN = 'sharma-x7k2m9qa';

interface StepAddressProps {
  slug: string;
  onSlugChange: (slug: string) => void;
  status: SlugStatus;
  suggestions: string[];
  onRetry: () => void;
  prefix: string;
  suffix: string;
  /** The address as shown to people, without `https://`. */
  displayAddress: string;
}

export function StepAddress({ displayAddress, ...slugProps }: StepAddressProps) {
  const { t } = useTranslation();
  const {
    register,
    trigger,
    getFieldState,
    formState: { errors },
  } = useFormContext<SetupValues>();
  const emailError = errors.replyToEmail?.message;

  return (
    <div className="flex flex-col gap-5">
      <SlugField {...slugProps} />

      <TextField
        id="setup-reply-email"
        type="email"
        icon={Mail}
        label={t('weddingSetup.address.email')}
        autoComplete="email"
        inputMode="email"
        hint={t('weddingSetup.address.emailHint')}
        error={emailError ? t(emailError) : undefined}
        {...register('replyToEmail', {
          onChange: () => {
            if (getFieldState('replyToEmail').error) void trigger('replyToEmail');
          },
        })}
      />

      <div className="flex items-start gap-2.5 rounded-xl bg-stone p-3.5">
        <Link2 aria-hidden="true" className="mt-0.5 size-[18px] shrink-0 text-burgundy" />
        <p className="min-w-0 text-[13px] leading-relaxed text-ink-secondary">
          <Trans
            i18nKey="weddingSetup.address.familyLink"
            values={{ link: `${displayAddress}/g/${EXAMPLE_FAMILY_TOKEN}` }}
            components={{
              code: (
                <span className="my-0.5 inline-block rounded bg-white px-1.5 py-0.5 font-mono text-xs font-medium break-all text-ink shadow-xs" />
              ),
            }}
          />
        </p>
      </div>
    </div>
  );
}
