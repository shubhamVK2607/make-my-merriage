// The "Get started in three steps" card on the left panel in Sign up mode. Step 1 (this screen) has a
// teal tick; the other two are still to come.
import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const steps = ['account', 'wedding', 'invite'] as const;

export function StepsCard() {
  const { t } = useTranslation();

  return (
    <div className="w-full rounded-2xl border border-card-border bg-white p-5 shadow-xl shadow-black/25">
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-base font-semibold tracking-tight text-ink">{t('auth.steps.title')}</p>
        <span className="shrink-0 rounded-full bg-stone px-2.5 py-1 text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-teal uppercase">
          {t('auth.steps.badge')}
        </span>
      </div>

      <ol className="flex flex-col gap-2">
        {steps.map((step, index) => {
          const done = index === 0;
          return (
            <li
              key={step}
              className={`flex items-start gap-3.5 rounded-lg p-2 ${done ? 'bg-stone' : ''}`}
            >
              {done ? (
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-teal text-white">
                  <Check className="size-[15px]" strokeWidth={2.5} />
                </span>
              ) : (
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-stone-muted">
                  <span className="size-2 rounded-full bg-silver" />
                </span>
              )}
              <span className="flex min-w-0 flex-col">
                <span className={`text-sm text-ink ${done ? 'font-semibold' : 'font-medium'}`}>
                  {t(`auth.steps.${step}.title`)}
                </span>
                <span className="text-[13px] text-ink-secondary">
                  {t(`auth.steps.${step}.text`)}
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
