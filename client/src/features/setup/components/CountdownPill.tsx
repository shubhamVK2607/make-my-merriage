// The small pill under the date: "90 days to go", "Wedding day is today", or grey "Date has passed".
import { History } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { WeddingPhase } from '@/lib/format';

export function CountdownPill({ phase, daysLeft }: { phase: WeddingPhase; daysLeft: number }) {
  const { t } = useTranslation();
  if (phase === 'after') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-stone-frame px-2.5 py-1 text-xs font-medium text-ink-secondary">
        <History aria-hidden="true" className="size-3.5" strokeWidth={2} />
        {t('weddingSetup.glance.passed')}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-light px-2.5 py-1 text-xs font-semibold text-teal">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-teal" />
      {phase === 'today'
        ? t('weddingSetup.glance.today')
        : t('weddingSetup.glance.daysToGo', { count: daysLeft })}
    </span>
  );
}
