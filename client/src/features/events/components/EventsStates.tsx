// The events list while it loads (six pulsing cards in the shape of the event cards), when it fails (red circle and Try again), and when the
// wedding has no events yet (calendar circle, the template and Add event buttons). From the Stitch frames
// "Events - Loading", "Events - Load error" and "Events - Empty".
import { CalendarDays, CircleAlert, Plus, RotateCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Spinner } from '@/components/Spinner';
import { busyPrimaryButton, busySecondaryButton, primaryButton, secondaryButton } from '../styles';

export function EventsSkeleton() {
  const { t } = useTranslation();
  return (
    <div role="status" className="@container">
      <span className="sr-only">{t('events.state.loading')}</span>
      <div
        aria-hidden="true"
        className="grid gap-6 @min-[480px]:grid-cols-2 @min-[720px]:grid-cols-3"
      >
        {[0, 1, 2, 3, 4, 5].map((n) => (
          <div key={n} className="h-[22rem] rounded-xl bg-stone-muted motion-safe:animate-pulse" />
        ))}
      </div>
    </div>
  );
}

const card =
  'mx-auto flex w-full flex-col items-center rounded-xl border border-card-border bg-white p-9 text-center shadow-sm';

/** Used by the list now and by the event detail page in stage B2. */
export function LoadErrorCard({ onRetry, retrying }: { onRetry: () => void; retrying: boolean }) {
  const { t } = useTranslation();
  return (
    <section className="flex justify-center py-9">
      <div className={`${card} max-w-[460px] gap-6`}>
        <div className="flex size-14 items-center justify-center rounded-full bg-error-soft">
          <CircleAlert aria-hidden="true" className="size-7 text-error-dark" strokeWidth={1.75} />
        </div>
        <div className="space-y-2">
          <h2 className="text-[22px] leading-7 font-semibold text-ink">
            {t('events.state.errorTitle')}
          </h2>
          <p className="text-sm text-ink-secondary">{t('events.state.errorText')}</p>
        </div>
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          aria-busy={retrying || undefined}
          className={`${retrying ? busyPrimaryButton : primaryButton} min-w-40`}
        >
          {retrying ? (
            <Spinner className="size-[18px]" />
          ) : (
            <RotateCw aria-hidden="true" className="size-[18px]" strokeWidth={2} />
          )}
          <span>{t('events.state.retry')}</span>
        </button>
      </div>
    </section>
  );
}

export function EventsEmpty({
  onAdd,
  onTemplate,
  templateBusy,
}: {
  onAdd: () => void;
  onTemplate: () => void;
  templateBusy: boolean;
}) {
  const { t } = useTranslation();
  return (
    <section className="flex justify-center py-9">
      <div className={`${card} max-w-[560px]`}>
        <div className="mb-6 flex size-16 items-center justify-center rounded-full bg-stone-frame">
          <CalendarDays aria-hidden="true" className="size-7 text-burgundy" strokeWidth={1.5} />
        </div>
        <h2 className="mb-2 text-[22px] leading-7 font-semibold text-ink">
          {t('events.state.emptyTitle')}
        </h2>
        <p className="mb-9 max-w-[380px] text-sm text-ink-secondary">
          {t('events.state.emptyText')}
        </p>
        <div className="flex w-full flex-col items-stretch justify-center gap-2 tablet:w-auto tablet:flex-row">
          <button
            type="button"
            onClick={onTemplate}
            disabled={templateBusy}
            aria-busy={templateBusy || undefined}
            className={templateBusy ? busySecondaryButton : secondaryButton}
          >
            {templateBusy && <Spinner className="size-[18px] text-burgundy" />}
            <span>{t('events.state.useTemplate')}</span>
          </button>
          <button type="button" onClick={onAdd} className={primaryButton}>
            <Plus aria-hidden="true" className="size-[18px]" strokeWidth={2} />
            <span>{t('events.header.add')}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
