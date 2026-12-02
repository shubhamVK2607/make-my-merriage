// Grey blocks in the same layout as the dashboard, softly pulsing (not with "reduce motion").
import { useTranslation } from 'react-i18next';

function Block({ className }: { className: string }) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-[14px] bg-stone-muted motion-safe:animate-pulse ${className}`}
    />
  );
}

export function DashboardSkeleton() {
  const { t } = useTranslation();
  return (
    <div role="status" className="space-y-6">
      <span className="sr-only">{t('dashboard.state.loading')}</span>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="space-y-3">
          <Block className="h-4 w-32" />
          <Block className="h-12 w-80 max-w-full" />
          <Block className="h-4 w-56" />
        </div>
        <Block className="h-20 w-40" />
      </div>
      <Block className="h-32 w-full" />
      <div className="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-4">
        {[0, 1, 2, 3].map((n) => (
          <Block key={n} className="h-52" />
        ))}
      </div>
      <div className="grid gap-4 desktop:grid-cols-12">
        <Block className="h-96 desktop:col-span-5" />
        <Block className="h-96 desktop:col-span-7" />
      </div>
      <div className="grid gap-4 desktop:grid-cols-2">
        <Block className="h-80" />
        <Block className="h-80" />
      </div>
      <div className="grid gap-4 desktop:grid-cols-3">
        {[0, 1, 2].map((n) => (
          <Block key={n} className="h-36" />
        ))}
      </div>
    </div>
  );
}
