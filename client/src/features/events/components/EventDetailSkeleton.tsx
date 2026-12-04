// The event page while it loads (plan events.md 2.4): grey pulsing blocks for the hero, the info cards and the
// schedule, in the same places as the real page. The pulse stops with "reduce motion".
import { useTranslation } from 'react-i18next';

const block = 'rounded-xl bg-stone-muted motion-safe:animate-pulse';

export function EventDetailSkeleton() {
  const { t } = useTranslation();
  return (
    <div role="status" className="space-y-6">
      <span className="sr-only">{t('events.detail.loading')}</span>
      <div
        aria-hidden="true"
        className="space-y-6 rounded-xl border border-card-border bg-white p-6"
      >
        <div className={`h-[152px] ${block}`} />
        <div className="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-[1fr_1fr_1.6fr_1fr]">
          {[0, 1, 2, 3].map((n) => (
            <div key={n} className={`h-[168px] ${block}`} />
          ))}
        </div>
      </div>
      <div
        aria-hidden="true"
        className="space-y-3 rounded-xl border border-card-border bg-white p-6"
      >
        <div className={`mb-6 h-6 w-40 ${block}`} />
        {[0, 1, 2].map((n) => (
          <div key={n} className={`h-[72px] ${block}`} />
        ))}
      </div>
    </div>
  );
}
