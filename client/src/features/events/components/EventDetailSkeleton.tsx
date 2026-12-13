// The event page while it loads (plan events.md 2.4): grey pulsing blocks for the header card, the schedule and the
// venue card, in the same places as the real page. The pulse stops with "reduce motion".
import { useTranslation } from 'react-i18next';

const block = 'rounded-xl bg-stone-muted motion-safe:animate-pulse';

export function EventDetailSkeleton() {
  const { t } = useTranslation();
  return (
    <div role="status" className="space-y-6">
      <span className="sr-only">{t('events.detail.loading')}</span>
      <div
        aria-hidden="true"
        className="space-y-4 rounded-xl border border-card-border border-t-[3px] border-t-burgundy bg-white p-6"
      >
        <div className={`h-10 w-56 ${block}`} />
        <div className={`h-5 w-full max-w-md ${block}`} />
        <div className="flex flex-wrap gap-2 pt-1">
          {[0, 1, 2].map((n) => (
            <div key={n} className={`h-8 w-44 rounded-full! ${block}`} />
          ))}
        </div>
      </div>
      <div
        aria-hidden="true"
        className="grid items-stretch gap-6 desktop:grid-cols-[minmax(0,1fr)_minmax(0,360px)]"
      >
        <div className="space-y-3 rounded-xl border border-card-border bg-white p-6">
          <div className={`mb-6 h-6 w-40 ${block}`} />
          {[0, 1, 2].map((n) => (
            <div key={n} className={`h-[72px] ${block}`} />
          ))}
        </div>
        <div className="space-y-4 rounded-xl border border-card-border border-t-[3px] border-t-burgundy bg-white p-5">
          <div className={`h-6 w-24 ${block}`} />
          <div className={`h-44 ${block}`} />
          <div className={`h-5 w-48 ${block}`} />
          <div className={`h-11 ${block}`} />
        </div>
      </div>
    </div>
  );
}
