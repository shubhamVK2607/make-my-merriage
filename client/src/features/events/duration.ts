// "3 hours", "1 hour 45 minutes", "40 minutes": how long an event lasts, written from translation.json.
import { useTranslation } from 'react-i18next';
import { durationParts } from '@/lib/format';

export function useDurationText() {
  const { t } = useTranslation();
  return (start: string, end: string) => {
    const { hours, minutes } = durationParts(start, end);
    const hoursText = t('events.detail.durationHours', { count: hours });
    const minutesText = t('events.detail.durationMinutes', { count: minutes });
    if (hours === 0) return minutesText;
    if (minutes === 0) return hoursText;
    return t('events.detail.durationBoth', { hours: hoursText, minutes: minutesText });
  };
}
