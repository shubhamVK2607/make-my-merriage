// Small pure functions that turn stored values into the text shown on screen (rupees, dates, times).
// Dates are `YYYY-MM-DD` text and times `HH:mm` text. Screens show India time (CLAUDE.md).
import type { DateOnly, DateTime, Money, TimeOnly } from '@mmm/shared';

const INDIA = 'Asia/Kolkata';

const DAY_MS = 24 * 60 * 60 * 1000;

/** A `YYYY-MM-DD` text as a Date at midnight UTC, so no time zone can move the day. */
function dateOnlyToUtc(date: DateOnly): Date {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function utcToDateOnly(date: Date): DateOnly {
  return date.toISOString().slice(0, 10);
}

/** ₹15,00,000 (Indian digit grouping), with paise only when there are some. */
export function formatRupees(amount: Money): string {
  return `₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(amount)}`;
}

/** 27 February 2027 */
export function formatLongDate(date: DateOnly): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dateOnlyToUtc(date));
}

/** 2 Dec */
export function formatShortDate(date: DateOnly): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(dateOnlyToUtc(date));
}

/** The day number with two digits and the month in capitals, for the event card block: { day: '03', month: 'JAN' }. */
export function formatDateBlock(date: DateOnly): { day: string; month: string } {
  const utc = dateOnlyToUtc(date);
  return {
    day: String(utc.getUTCDate()).padStart(2, '0'),
    month: new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' })
      .format(utc)
      .toUpperCase(),
  };
}

/** 11:00 AM, from `11:00` or `18:30`. */
export function formatTime(time: TimeOnly): string {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${String(minutes).padStart(2, '0')} ${suffix}`;
}

/** "4:00 PM – 7:00 PM", or only the start time when there is no end time. */
export function formatTimeRange(start: TimeOnly, end?: TimeOnly): string {
  return end ? `${formatTime(start)} – ${formatTime(end)}` : formatTime(start);
}

/** Thursday, for `2027-02-25`. */
export function formatWeekday(date: DateOnly): string {
  return new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: 'UTC' }).format(
    dateOnlyToUtc(date),
  );
}

/** How long from `start` to `end` on the same day, in whole hours and the minutes left: 10:00 to 13:30 gives 3 and 30. */
export function durationParts(start: TimeOnly, end: TimeOnly): { hours: number; minutes: number } {
  const toMinutes = (time: TimeOnly) => {
    const [hours = 0, minutes = 0] = time.split(':').map(Number);
    return hours * 60 + minutes;
  };
  const total = Math.max(0, toMinutes(end) - toMinutes(start));
  return { hours: Math.floor(total / 60), minutes: total % 60 };
}

/** 2 Dec, 9:00 AM in India time, from a UTC date-time. */
export function formatDateTimeShort(value: DateTime): string {
  const date = new Date(value);
  const day = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: INDIA,
  }).format(date);
  const time = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: INDIA,
  }).format(date);
  return `${day}, ${time}`;
}

/** Today's date in India as `YYYY-MM-DD`. */
export function todayInIndia(now: Date = new Date()): DateOnly {
  return new Intl.DateTimeFormat('en-CA', { timeZone: INDIA }).format(now);
}

/** Whole days from today (India time) to `date`: 0 on the day, negative after it. */
export function daysFromToday(date: DateOnly, now: Date = new Date()): number {
  return Math.round(
    (dateOnlyToUtc(date).getTime() - dateOnlyToUtc(todayInIndia(now)).getTime()) / DAY_MS,
  );
}

/** `date` moved by a number of days (negative goes back). */
export function addDays(date: DateOnly, days: number): DateOnly {
  return utcToDateOnly(new Date(dateOnlyToUtc(date).getTime() + days * DAY_MS));
}

/** How long ago, as a unit and a count, so the screen can write the words from translation.json. */
export function timeAgoParts(
  value: DateTime,
  now: Date = new Date(),
): { unit: 'now' | 'minute' | 'hour' | 'day'; count: number } {
  const seconds = Math.max(0, Math.round((now.getTime() - new Date(value).getTime()) / 1000));
  if (seconds < 60) return { unit: 'now', count: 0 };
  if (seconds < 3600) return { unit: 'minute', count: Math.floor(seconds / 60) };
  if (seconds < 86400) return { unit: 'hour', count: Math.floor(seconds / 3600) };
  return { unit: 'day', count: Math.floor(seconds / 86400) };
}

/** "riya sharma" gives "Riya Sharma": the first letter of each word in capitals. */
export function capitaliseWords(text: string): string {
  return text.replace(
    /(^|\s)(\S)/gu,
    (_match, space: string, letter: string) => `${space}${letter.toLocaleUpperCase()}`,
  );
}

/** The first word of a name: "Riya Sharma" gives "Riya". */
export function firstWord(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name;
}

/** First letters of the first two words of the name: "Riya Sharma" gives "RS". */
export function initialsOf(name: string): string {
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0] ?? '');
  return letters.join('').toLocaleUpperCase();
}

export type WeddingPhase = 'before' | 'today' | 'after';

/** Days left until the wedding day (India time) and whether it is before, on or after the day. */
export function weddingCountdown(
  date: DateOnly,
  now: Date = new Date(),
): { daysLeft: number; phase: WeddingPhase } {
  const daysLeft = daysFromToday(date, now);
  const phase = daysLeft > 0 ? 'before' : daysLeft === 0 ? 'today' : 'after';
  return { daysLeft, phase };
}
