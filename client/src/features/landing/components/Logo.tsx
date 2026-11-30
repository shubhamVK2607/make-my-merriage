// The round burgundy "MM" badge used as the brand mark.
import { useTranslation } from 'react-i18next';

export function Logo({ className = 'h-8 w-8 text-xs' }: { className?: string }) {
  const { t } = useTranslation();
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full bg-burgundy font-bold tracking-tight text-white shadow-sm ${className}`}
    >
      {t('landing.logoInitials')}
    </span>
  );
}
