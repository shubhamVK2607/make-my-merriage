// The sample "Replies" card on the left panel in Log in mode: a ring at 43% and one recent reply.
// The numbers are sample data from the Stitch design, not real data.
import { useTranslation } from 'react-i18next';

const REPLIED = 61;
const TOTAL = 142;
const RADIUS = 26;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function RepliesCard() {
  const { t } = useTranslation();
  const share = REPLIED / TOTAL;

  return (
    <div className="w-full rounded-2xl border border-card-border bg-white p-5 shadow-xl shadow-black/25">
      <p className="mb-4 text-base font-semibold tracking-tight text-ink">
        {t('auth.replies.title')}
      </p>

      <div className="flex items-center gap-4">
        <div className="relative flex size-16 shrink-0 items-center justify-center">
          <svg className="size-16 -rotate-90" viewBox="0 0 64 64">
            <circle
              cx="32"
              cy="32"
              r={RADIUS}
              fill="none"
              strokeWidth="6"
              className="stroke-stone-muted"
            />
            <circle
              cx="32"
              cy="32"
              r={RADIUS}
              fill="none"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE * (1 - share)}
              className="stroke-teal"
            />
          </svg>
          <span className="absolute text-xs font-bold text-ink">
            {t('auth.replies.percent', { percent: Math.round(share * 100) })}
          </span>
        </div>
        <div className="flex min-w-0 flex-col">
          <span className="text-sm leading-snug font-semibold text-ink">
            {t('auth.replies.replied', { replied: REPLIED, total: TOTAL })}
          </span>
          <span className="mt-0.5 text-xs text-ink-secondary">
            {t('auth.replies.waiting', { count: TOTAL - REPLIED })}
          </span>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3 border-t border-stone-frame pt-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-stone-frame text-xs font-semibold text-burgundy">
          {t('auth.replies.activityInitials')}
        </span>
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-[13px] font-medium text-ink">
            {t('auth.replies.activity')}
          </span>
          <span className="text-xs text-ink-secondary">{t('auth.replies.activityTime')}</span>
        </div>
      </div>
    </div>
  );
}
