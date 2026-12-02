// The 3 steps on the dark panel: done = teal circle with a tick, current = white circle with a
// burgundy dot, upcoming = outline circle with its number (plan setup.md 2.2).
import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SETUP_STEPS, type SetupStep } from '../setupSteps';

export function SetupSteps({ current }: { current: SetupStep }) {
  const { t } = useTranslation();
  return (
    <ol className="mt-10 flex flex-col gap-5">
      {SETUP_STEPS.map(({ step, labelKey }) => {
        const done = step < current;
        const active = step === current;
        return (
          <li key={step} className="flex items-center gap-3.5">
            {done ? (
              <span className="flex size-8 items-center justify-center rounded-full bg-teal text-white shadow-sm">
                <Check className="size-4" strokeWidth={2.5} />
              </span>
            ) : active ? (
              <span className="flex size-8 items-center justify-center rounded-full bg-white shadow-sm">
                <span className="size-2.5 rounded-full bg-burgundy" />
              </span>
            ) : (
              <span className="flex size-8 items-center justify-center rounded-full border border-white/40 text-xs font-medium text-white/80">
                {step}
              </span>
            )}
            <span
              className={`text-sm ${
                active
                  ? 'font-semibold text-white'
                  : done
                    ? 'font-medium text-silver'
                    : 'font-medium text-white/60'
              }`}
            >
              {t(labelKey)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
