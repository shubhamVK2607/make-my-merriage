// "Needs date and venue" on template events until a date, time or venue is saved (PRD EVT-4).
import { useTranslation } from 'react-i18next';

export function NeedsDetailsPill() {
  const { t } = useTranslation();
  return (
    <span className="inline-flex items-center rounded-full bg-stone-frame px-3 py-1.5 text-xs font-medium whitespace-nowrap text-burgundy">
      {t('events.list.needsDetails')}
    </span>
  );
}
