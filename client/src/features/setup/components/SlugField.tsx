// The "Wedding website link" field: the address form around the input and the check result under it
// (plan setup.md 2.4): checking, available, taken with suggestions, reserved, invalid, or check failed.
import type { ChangeEvent, ReactNode } from 'react';
import { CircleAlert, CircleCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Spinner } from '@/components/Spinner';
import { TextField } from '@/components/TextField';
import { VALIDATION_VALUES } from '../setupForm';
import { cleanSlugInput } from '../slugInput';
import type { SlugStatus } from '../slugStatus';
import { SuggestionChips } from './SuggestionChips';

const STATUS_ID = 'setup-slug-status';

interface SlugFieldProps {
  slug: string;
  onSlugChange: (slug: string) => void;
  status: SlugStatus;
  suggestions: string[];
  onRetry: () => void;
  prefix: string;
  suffix: string;
}

function ErrorLine({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-1.5 text-[13px] font-medium text-error">
      <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

export function SlugField({
  slug,
  onSlugChange,
  status,
  suggestions,
  onRetry,
  prefix,
  suffix,
}: SlugFieldProps) {
  const { t } = useTranslation();
  const bad = status !== 'checking' && status !== 'available';

  return (
    <TextField
      id="setup-slug"
      label={t('weddingSetup.address.link')}
      prefix={prefix}
      suffix={suffix}
      value={slug}
      onChange={(e: ChangeEvent<HTMLInputElement>) => onSlugChange(cleanSlugInput(e.target.value))}
      autoComplete="off"
      autoCapitalize="none"
      spellCheck={false}
      invalid={bad}
      aria-describedby={STATUS_ID}
      below={
        <div id={STATUS_ID} role="status" className="mt-1.5 flex flex-col gap-2">
          {status === 'checking' && (
            <p className="flex items-center gap-1.5 text-[13px] text-ink-secondary">
              <Spinner className="size-4 text-ink-secondary" />
              <span>{t('weddingSetup.address.checking')}</span>
            </p>
          )}
          {status === 'available' && (
            <p className="flex items-center gap-1.5 text-[13px] font-medium text-teal">
              <CircleCheck aria-hidden="true" className="size-4 shrink-0" />
              <span>{t('weddingSetup.address.available')}</span>
            </p>
          )}
          {status === 'taken' && (
            <>
              <ErrorLine>{t('weddingSetup.address.taken')}</ErrorLine>
              <SuggestionChips suggestions={suggestions} onPick={onSlugChange} />
            </>
          )}
          {status === 'reserved' && <ErrorLine>{t('weddingSetup.address.reserved')}</ErrorLine>}
          {status === 'invalid' && (
            <ErrorLine>{t('validation.slugInvalid', VALIDATION_VALUES)}</ErrorLine>
          )}
          {status === 'failed' && (
            <ErrorLine>
              {t('weddingSetup.address.failed')}{' '}
              <button
                type="button"
                onClick={onRetry}
                className="cursor-pointer rounded font-medium text-burgundy underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-burgundy"
              >
                {t('weddingSetup.address.retry')}
              </button>
            </ErrorLine>
          )}
        </div>
      }
    />
  );
}
