// The three numbered steps: share a code, guests add photos, everyone views them.
import { useTranslation } from 'react-i18next';

const steps = ['share', 'add', 'view'] as const;

export function PhotoSteps() {
  const { t } = useTranslation();

  return (
    <ol className="flex flex-col gap-6">
      {steps.map((key, index) => (
        <li key={key} className="flex items-start gap-4">
          <span
            aria-hidden="true"
            className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-burgundy text-sm font-semibold text-white"
          >
            {index + 1}
          </span>
          <div>
            <h3 className="text-[17px] font-semibold text-ink">
              {t(`landing.photos.steps.${key}.title`)}
            </h3>
            <p className="mt-0.5 text-[15px] text-ink-secondary">
              {t(`landing.photos.steps.${key}.text`)}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
