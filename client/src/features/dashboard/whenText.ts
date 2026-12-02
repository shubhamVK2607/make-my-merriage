// "today", "tomorrow" or "in 35 days", from a number of days. Used by the Next chip, event cards and task rows.
import type { TFunction } from 'i18next';

export function whenText(t: TFunction, days: number): string {
  if (days <= 0) return t('dashboard.when.today');
  if (days === 1) return t('dashboard.when.tomorrow');
  return t('dashboard.when.inDays', { count: days });
}
