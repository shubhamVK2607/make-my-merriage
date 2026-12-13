// What the events list shows about time, worked out from the events and today's date in India.
// Pure functions, used by the event cards and the journey strip.
import { EVENT, type DateOnly, type Event, type ScheduleItem } from '@mmm/shared';
import { daysFromToday } from '@/lib/format';

/** The `id` of a card, so the journey strip can scroll to it. */
export const eventCardId = (id: string) => `event-card-${id}`;

/** A day that has passed. An event today is still coming up. */
export function isPastDate(date: DateOnly, now: Date = new Date()): boolean {
  return daysFromToday(date, now) < 0;
}

/** The first schedule items for a card, and how many more there are. */
export function schedulePreview(schedule: readonly ScheduleItem[]): {
  shown: ScheduleItem[];
  more: number;
} {
  return {
    shown: schedule.slice(0, EVENT.schedulePreviewCount),
    more: Math.max(0, schedule.length - EVENT.schedulePreviewCount),
  };
}

export interface JourneyDot {
  date: DateOnly;
  past: boolean;
  /** The first date that has not passed. */
  next: boolean;
  /** Days since the dot before it; `null` for the first dot. */
  gapDays: number | null;
}

export interface Journey {
  dots: JourneyDot[];
  /** Days until the first coming date (0 is today); `null` when every date has passed. */
  daysToGo: number | null;
  /** Events that still need details. */
  needDetails: number;
}

/** One dot for each date that has an event (several events on one date share a dot), oldest first. */
export function buildJourney(events: readonly Event[], now: Date = new Date()): Journey {
  const dates = [...new Set(events.map((event) => event.date))].sort();
  const nextDate = dates.find((date) => !isPastDate(date, now));
  const dots = dates.map((date, index): JourneyDot => {
    const before = dates[index - 1];
    return {
      date,
      past: isPastDate(date, now),
      next: date === nextDate,
      gapDays: before === undefined ? null : daysFromToday(date, now) - daysFromToday(before, now),
    };
  });
  return {
    dots,
    daysToGo: nextDate === undefined ? null : daysFromToday(nextDate, now),
    needDetails: events.filter((event) => event.needsDetails).length,
  };
}
