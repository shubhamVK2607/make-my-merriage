// "Step N of 3" and a bar in 3 parts, teal up to the current step.
import { useTranslation } from 'react-i18next';
import { SETUP_STEPS, type SetupStep } from '../setupSteps';

export function StepProgress({ current }: { current: SetupStep }) {
  const { t } = useTranslation();
  return (
    <div className="mb-6">
      <p className="mb-2 text-[13px] font-medium text-ink-secondary">
        {t('weddingSetup.stepOf', { step: current, total: SETUP_STEPS.length })}
      </p>
      <div aria-hidden="true" className="grid grid-cols-3 gap-1.5">
        {SETUP_STEPS.map(({ step }) => (
          <div
            key={step}
            className={`h-1.5 rounded-full motion-safe:transition-colors ${
              step <= current ? 'bg-teal' : 'bg-stone-muted'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
