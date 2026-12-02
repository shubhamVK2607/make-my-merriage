// Dummy dashboard data with the same shape as the real GET /api/dashboard answer (plan dashboard.md section 3).
// Dates are worked out from "now", so "90 days to go" stays true whatever day you open it.
// This whole folder is deleted when the real endpoint exists.
import type { Dashboard, DashboardEvent, DashboardTask, TaskStatus } from '@mmm/shared';
import { addDays, todayInIndia } from '@/lib/format';
import type { DashState } from '@/lib/devDashState';

/** The states that have data. `loading` and `error` are made by `getDashboard`, not here. */
export type FixtureState = Exclude<DashState, 'loading' | 'error'>;

function event(
  id: string,
  name: string,
  date: string,
  startTime: string,
  venueName: string | undefined,
  families: number,
  replies: { yes: number; no: number; pending: number },
  peopleConfirmed: number,
): DashboardEvent {
  return {
    id,
    name,
    date,
    startTime,
    ...(venueName ? { venueName } : {}),
    invitedFamilies: families,
    peopleConfirmed,
    replies,
    needsDetails: !venueName,
  };
}

function task(
  index: number,
  title: string,
  status: TaskStatus,
  ownerName: string,
  dueDate: string,
  today: string,
  eventName?: string,
): DashboardTask {
  const daysOverdue = Math.round(
    (new Date(today).getTime() - new Date(dueDate).getTime()) / 86_400_000,
  );
  const overdue = status !== 'done' && daysOverdue > 0;
  const at = `${today}T06:30:00.000Z`;
  return {
    id: `0000000000000000000000${String(index).padStart(2, '0')}`,
    title,
    owner: { type: 'name', name: ownerName },
    status,
    dueDate,
    overdue,
    ...(overdue ? { daysOverdue } : {}),
    createdBy: { id: 'u1', name: 'Riya Sharma' },
    createdAt: at,
    updatedAt: at,
    ...(eventName ? { eventName } : {}),
  };
}

function normalDashboard(now: Date): Dashboard {
  const today = todayInIndia(now);
  const hoursAgo = (hours: number) => new Date(now.getTime() - hours * 3_600_000).toISOString();

  return {
    wedding: {
      brideName: 'Riya',
      groomName: 'Arjun',
      date: addDays(today, 90),
      city: 'Patna',
      daysLeft: 90,
      phase: 'before',
    },
    checklist: {
      eventsAdded: true,
      guestsAdded: true,
      invitationsSent: false,
      themePicked: true,
      websitePublished: true,
      budgetSet: true,
    },
    events: {
      total: 6,
      upcoming: [
        event(
          'e1',
          'Tilak',
          addDays(today, 35),
          '11:00',
          'Hotel Maurya, Patna',
          40,
          { yes: 26, no: 3, pending: 11 },
          38,
        ),
        event(
          'e2',
          'Haldi',
          addDays(today, 88),
          '10:00',
          'Riya family home',
          64,
          { yes: 38, no: 6, pending: 20 },
          96,
        ),
        event(
          'e3',
          'Mehndi',
          addDays(today, 88),
          '16:00',
          'Riya family home',
          70,
          { yes: 41, no: 5, pending: 24 },
          104,
        ),
        event(
          'e4',
          'Baraat',
          addDays(today, 90),
          '18:00',
          undefined,
          88,
          { yes: 30, no: 4, pending: 54 },
          72,
        ),
        event(
          'e5',
          'Vivaah',
          addDays(today, 90),
          '21:00',
          'Gandhi Maidan Lawns',
          142,
          { yes: 61, no: 7, pending: 74 },
          214,
        ),
        event(
          'e6',
          'Reception',
          addDays(today, 91),
          '19:00',
          'Gandhi Maidan Lawns',
          120,
          { yes: 20, no: 2, pending: 98 },
          52,
        ),
      ],
    },
    guests: {
      families: 142,
      people: 560,
      peopleConfirmed: 214,
      bySide: {
        bride: { families: 64, people: 250, familiesReplied: 30 },
        groom: { families: 78, people: 310, familiesReplied: 49 },
      },
      allReplied: 61,
      someReplied: 18,
      noReply: 63,
      noEvents: 0,
      lastReply: {
        familyName: 'Sharma Family',
        eventName: 'Haldi',
        answer: 'yes',
        at: hoursAgo(2),
      },
    },
    invitations: {
      sent: 111,
      notSent: 22,
      failed: 3,
      noEmail: 6,
      opened: 98,
      nextReminder: { at: `${addDays(today, 1)}T03:30:00.000Z`, families: 81 },
    },
    tasks: {
      pending: 12,
      todo: 8,
      inProgress: 4,
      overdue: 3,
      dueThisWeek: 4,
      next: [
        task(
          1,
          'Confirm the Mithila caterer menu',
          'todo',
          'Meera',
          addDays(today, -3),
          today,
          'Haldi',
        ),
        task(
          2,
          'Book Pandit Ji for the Vivaah',
          'inProgress',
          'Arjun',
          addDays(today, -2),
          today,
          'Vivaah',
        ),
        task(3, 'Print the Tilak gift tags', 'todo', 'Riya', addDays(today, -1), today, 'Tilak'),
        task(
          4,
          'Send the save-the-date to the maternal side',
          'todo',
          'Meera',
          addDays(today, 2),
          today,
        ),
        task(
          5,
          'Finalise the Baraat route with the band',
          'inProgress',
          'Arjun',
          addDays(today, 6),
          today,
          'Baraat',
        ),
      ],
    },
    expenses: {
      budgetTotal: 1_500_000,
      spent: 420_000,
      remaining: 1_080_000,
      topCategories: [
        { category: 'catering', amount: 160_000 },
        { category: 'venue', amount: 120_000 },
        { category: 'decorFlowers', amount: 80_000 },
        { category: 'photoVideo', amount: 40_000 },
      ],
    },
    vendors: { total: 9, booked: 6, bookedAmount: 650_000 },
    photos: { count: 0, limit: 1000, uploadsOpen: true },
    live: { visibleStreams: 0, total: 0 },
  };
}

function emptyDashboard(now: Date): Dashboard {
  const today = todayInIndia(now);
  const zeroSide = { families: 0, people: 0, familiesReplied: 0 };
  return {
    wedding: {
      brideName: 'Riya',
      groomName: 'Arjun',
      date: addDays(today, 120),
      city: 'Patna',
      daysLeft: 120,
      phase: 'before',
    },
    checklist: {
      eventsAdded: false,
      guestsAdded: false,
      invitationsSent: false,
      themePicked: true,
      websitePublished: false,
      budgetSet: false,
    },
    events: { total: 0, upcoming: [] },
    guests: {
      families: 0,
      people: 0,
      peopleConfirmed: 0,
      bySide: { bride: zeroSide, groom: zeroSide },
      allReplied: 0,
      someReplied: 0,
      noReply: 0,
      noEvents: 0,
    },
    invitations: { sent: 0, notSent: 0, failed: 0, noEmail: 0, opened: 0 },
    tasks: { pending: 0, todo: 0, inProgress: 0, overdue: 0, dueThisWeek: 0, next: [] },
    expenses: { spent: 0, topCategories: [] },
    vendors: { total: 0, booked: 0, bookedAmount: 0 },
    photos: { count: 0, limit: 1000, uploadsOpen: true },
    live: { visibleStreams: 0, total: 0 },
  };
}

function weddingDayDashboard(now: Date): Dashboard {
  const today = todayInIndia(now);
  const base = normalDashboard(now);
  return {
    ...base,
    wedding: { ...base.wedding, date: today, daysLeft: 0, phase: 'today' },
    checklist: { ...base.checklist, websitePublished: true },
    events: {
      total: 6,
      upcoming: [
        event(
          'e4',
          'Baraat',
          today,
          '18:00',
          'Gandhi Maidan Lawns',
          88,
          { yes: 80, no: 4, pending: 4 },
          290,
        ),
        event(
          'e5',
          'Vivaah',
          today,
          '21:00',
          'Gandhi Maidan Lawns',
          142,
          { yes: 120, no: 8, pending: 14 },
          440,
        ),
        event(
          'e6',
          'Reception',
          addDays(today, 1),
          '19:00',
          'Gandhi Maidan Lawns',
          120,
          { yes: 98, no: 6, pending: 16 },
          360,
        ),
      ],
    },
    guests: { ...base.guests, allReplied: 120, someReplied: 10, noReply: 12, peopleConfirmed: 440 },
    invitations: { ...base.invitations, nextReminder: undefined },
    photos: { count: 240, limit: 1000, uploadsOpen: true },
    live: { visibleStreams: 1, total: 1 },
  };
}

function afterDashboard(now: Date): Dashboard {
  const today = todayInIndia(now);
  const base = normalDashboard(now);
  return {
    ...base,
    wedding: { ...base.wedding, date: addDays(today, -10), daysLeft: -10, phase: 'after' },
    checklist: {
      eventsAdded: true,
      guestsAdded: true,
      invitationsSent: true,
      themePicked: true,
      websitePublished: true,
      budgetSet: true,
    },
    events: { total: 6, upcoming: [] },
    guests: { ...base.guests, allReplied: 120, someReplied: 10, noReply: 12, peopleConfirmed: 440 },
    invitations: { ...base.invitations, nextReminder: undefined },
    tasks: { pending: 0, todo: 0, inProgress: 0, overdue: 0, dueThisWeek: 0, next: [] },
    photos: { count: 240, limit: 1000, uploadsOpen: true },
    live: { visibleStreams: 0, total: 1 },
  };
}

function overBudgetDashboard(now: Date): Dashboard {
  const base = normalDashboard(now);
  return {
    ...base,
    expenses: { ...base.expenses, spent: 1_565_000, remaining: 0 },
  };
}

/** The dummy answer for one state. `now` is a parameter so tests get the same numbers every day. */
export function buildDummyDashboard(state: FixtureState, now: Date = new Date()): Dashboard {
  switch (state) {
    case 'empty':
      return emptyDashboard(now);
    case 'weddingDay':
      return weddingDayDashboard(now);
    case 'after':
      return afterDashboard(now);
    case 'overBudget':
      return overBudgetDashboard(now);
    case 'normal':
      return normalDashboard(now);
  }
}
