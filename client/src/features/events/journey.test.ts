import type { Event, ScheduleItem } from '@mmm/shared';
import { describe, expect, it } from 'vitest';
import { buildJourney, isPastDate, schedulePreview } from './journey';

// 29 November 2026, 12:00 in India.
const NOW = new Date('2026-11-29T06:30:00Z');

function event(date: string, needsDetails = false): Event {
  return { id: date, name: 'E', date, startTime: '10:00', needsDetails } as Event;
}

function items(count: number): ScheduleItem[] {
  return Array.from({ length: count }, (_, n) => ({
    id: String(n),
    time: `1${n}:00`,
    title: `Item ${n + 1}`,
  }));
}

describe('isPastDate', () => {
  it('is false today and after, true before (India time)', () => {
    expect(isPastDate('2026-11-28', NOW)).toBe(true);
    expect(isPastDate('2026-11-29', NOW)).toBe(false);
    expect(isPastDate('2026-11-30', NOW)).toBe(false);
  });

  it('uses the India date late in the evening UTC', () => {
    // 29 Nov 20:00 UTC is already 30 Nov 01:30 in India.
    expect(isPastDate('2026-11-29', new Date('2026-11-29T20:00:00Z'))).toBe(true);
  });
});

describe('schedulePreview', () => {
  it('shows up to 3 items and counts the rest', () => {
    expect(schedulePreview(items(0))).toEqual({ shown: [], more: 0 });
    expect(schedulePreview(items(3)).more).toBe(0);
    const five = schedulePreview(items(5));
    expect(five.shown.map((item) => item.title)).toEqual(['Item 1', 'Item 2', 'Item 3']);
    expect(five.more).toBe(2);
  });
});

describe('buildJourney', () => {
  it('has one dot per date, the gaps in days, and marks past and next', () => {
    const journey = buildJourney(
      [
        event('2026-11-20'),
        event('2026-12-05', true),
        event('2026-12-05', true),
        event('2026-12-09'),
        event('2026-12-20', true),
      ],
      NOW,
    );
    expect(journey.dots.map((dot) => dot.date)).toEqual([
      '2026-11-20',
      '2026-12-05',
      '2026-12-09',
      '2026-12-20',
    ]);
    expect(journey.dots.map((dot) => dot.gapDays)).toEqual([null, 15, 4, 11]);
    expect(journey.dots.map((dot) => dot.past)).toEqual([true, false, false, false]);
    expect(journey.dots.map((dot) => dot.next)).toEqual([false, true, false, false]);
    expect(journey.daysToGo).toBe(6);
    expect(journey.needDetails).toBe(3);
  });

  it('says 0 days to go on the day itself, and null when every date has passed', () => {
    expect(buildJourney([event('2026-11-29')], NOW).daysToGo).toBe(0);
    const done = buildJourney([event('2026-11-01')], NOW);
    expect(done.daysToGo).toBeNull();
    expect(done.dots[0]).toMatchObject({ past: true, next: false });
  });

  it('puts events that arrive out of order in date order', () => {
    expect(
      buildJourney([event('2026-12-09'), event('2026-12-05')], NOW).dots.map((d) => d.date),
    ).toEqual(['2026-12-05', '2026-12-09']);
  });
});
