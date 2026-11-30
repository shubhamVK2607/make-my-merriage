// Very large, faded "Make My Marriage" at the bottom edge, slightly cut off. Decoration only.
import { useTranslation } from 'react-i18next';

export function Wordmark() {
  const { t } = useTranslation();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none mt-2 -mb-5 flex w-full justify-center overflow-hidden leading-none select-none tablet:-mb-6 desktop:-mb-8"
    >
      <span className="font-display text-[44px] font-bold tracking-tight whitespace-nowrap text-white/[0.06] tablet:text-[72px] desktop:text-[120px]">
        {t('app.name')}
      </span>
    </div>
  );
}
