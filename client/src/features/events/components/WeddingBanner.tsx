// The burgundy couple banner at the top of the events page (plan events.md 2.2, answer 8): names in the display
// font, then the date and city, from the wedding already read for the dashboard (`['wedding']`).
// A grey block while it loads; nothing if it cannot be read (the rest of the page still works).
import { useTranslation } from 'react-i18next';
import { useWeddingDetails } from '@/features/wedding/hooks/useWeddingDetails';
import { formatLongDate } from '@/lib/format';

export function WeddingBanner() {
  const { t } = useTranslation();
  const { data: wedding, isLoading } = useWeddingDetails();

  if (!wedding) {
    return isLoading ? (
      <div
        aria-hidden="true"
        className="h-[92px] rounded-xl bg-stone-muted motion-safe:animate-pulse"
      />
    ) : null;
  }

  return (
    <div className="rounded-xl bg-linear-135 from-burgundy to-burgundy-dark px-6 py-6 text-white shadow-sm tablet:px-8">
      <p className="font-display text-[28px] leading-9 font-semibold tracking-tight break-words">
        {t('events.banner.couple', { bride: wedding.brideName, groom: wedding.groomName })}
      </p>
      <p className="mt-1 text-sm text-white/90">
        {t('events.banner.dateCity', { date: formatLongDate(wedding.date), city: wedding.city })}
      </p>
    </div>
  );
}
