// "Events", its line, and the two buttons: Add Mithila events (white, sparkle) and Add event (burgundy, plus).
// Both are disabled at the 30-event limit; the template button shows a spinner while it runs.
import { Plus, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Spinner } from '@/components/Spinner';
import { busySecondaryButton, primaryButton, secondaryButton } from '../styles';

export function EventsHeader({
  onAdd,
  onTemplate,
  atLimit,
  templateBusy,
}: {
  onAdd: () => void;
  onTemplate: () => void;
  atLimit: boolean;
  templateBusy: boolean;
}) {
  const { t } = useTranslation();
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-[32px] leading-10 font-semibold tracking-tight text-ink">
          {t('events.header.title')}
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">{t('events.header.subtitle')}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onTemplate}
          disabled={atLimit || templateBusy}
          aria-busy={templateBusy || undefined}
          className={templateBusy ? busySecondaryButton : secondaryButton}
        >
          {templateBusy ? (
            <Spinner className="size-[18px] text-burgundy" />
          ) : (
            <Sparkles aria-hidden="true" className="size-[18px] text-burgundy" strokeWidth={1.75} />
          )}
          <span>{t('events.header.addTemplate')}</span>
        </button>
        <button type="button" onClick={onAdd} disabled={atLimit} className={primaryButton}>
          <Plus aria-hidden="true" className="size-[18px]" strokeWidth={2} />
          <span>{t('events.header.add')}</span>
        </button>
      </div>
    </header>
  );
}
