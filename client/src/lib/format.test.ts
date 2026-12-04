import { describe, expect, it } from 'vitest';
import {
  capitaliseWords,
  addDays,
  daysFromToday,
  durationParts,
  formatDateBlock,
  formatDateTimeShort,
  formatLongDate,
  formatRupees,
  formatShortDate,
  formatTime,
  formatTimeRange,
  formatWeekday,
  timeAgoParts,
  todayInIndia,
} from './format';

describe('formatRupees', () => {
  it('groups digits the Indian way', () => {
    expect(formatRupees(1500000)).toBe('₹15,00,000');
    expect(formatRupees(420000)).toBe('₹4,20,000');
    expect(formatRupees(0)).toBe('₹0');
  });

  it('keeps paise only when there are some', () => {
    expect(formatRupees(1250.5)).toBe('₹1,250.5');
  });
});

describe('dates and times', () => {
  it('writes a long date', () => {
    expect(formatLongDate('2027-02-27')).toBe('27 February 2027');
  });

  it('writes a short date and a date block', () => {
    expect(formatShortDate('2026-12-02')).toBe('2 Dec');
    expect(formatDateBlock('2027-01-03')).toEqual({ day: '03', month: 'JAN' });
  });

  it('writes a 12-hour time', () => {
    expect(formatTime('11:00')).toBe('11:00 AM');
    expect(formatTime('18:30')).toBe('6:30 PM');
    expect(formatTime('00:05')).toBe('12:05 AM');
    expect(formatTime('12:00')).toBe('12:00 PM');
  });

  it('writes a time range, or only the start without an end', () => {
    expect(formatTimeRange('16:00', '19:00')).toBe('4:00 PM – 7:00 PM');
    expect(formatTimeRange('10:00')).toBe('10:00 AM');
  });

  it('names the weekday of a date', () => {
    expect(formatWeekday('2027-02-25')).toBe('Thursday');
  });

  it('splits a duration into hours and minutes', () => {
    expect(durationParts('10:00', '13:00')).toEqual({ hours: 3, minutes: 0 });
    expect(durationParts('18:30', '20:15')).toEqual({ hours: 1, minutes: 45 });
    expect(durationParts('10:00', '10:40')).toEqual({ hours: 0, minutes: 40 });
  });

  it('writes a date-time in India time', () => {
    expect(formatDateTimeShort('2026-12-02T03:30:00Z')).toBe('2 Dec, 9:00 AM');
  });

  it('adds days across a month end', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28');
  });
});

describe('days from today (India time)', () => {
  // 20:00 UTC on 1 December is already 1:30 AM on 2 December in India.
  const now = new Date('2026-12-01T20:00:00Z');

  it('uses the date in India, not in UTC', () => {
    expect(todayInIndia(now)).toBe('2026-12-02');
  });

  it('is 0 on the day, positive before it and negative after it', () => {
    expect(daysFromToday('2026-12-02', now)).toBe(0);
    expect(daysFromToday('2027-01-06', now)).toBe(35);
    expect(daysFromToday('2026-11-29', now)).toBe(-3);
  });
});

describe('timeAgoParts', () => {
  const now = new Date('2026-12-02T10:00:00Z');

  it('picks the biggest fitting unit', () => {
    expect(timeAgoParts('2026-12-02T09:59:40Z', now)).toEqual({ unit: 'now', count: 0 });
    expect(timeAgoParts('2026-12-02T09:15:00Z', now)).toEqual({ unit: 'minute', count: 45 });
    expect(timeAgoParts('2026-12-02T08:00:00Z', now)).toEqual({ unit: 'hour', count: 2 });
    expect(timeAgoParts('2026-11-29T10:00:00Z', now)).toEqual({ unit: 'day', count: 3 });
  });
});

describe('capitaliseWords', () => {
  it('capitalises the first letter of each word', () => {
    expect(capitaliseWords('riya sharma')).toBe('Riya Sharma');
    expect(capitaliseWords('Riya')).toBe('Riya');
    expect(capitaliseWords('')).toBe('');
  });
});
