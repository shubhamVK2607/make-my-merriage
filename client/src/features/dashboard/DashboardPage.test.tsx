// The Dashboard with the dummy data for each state. "Today" is fixed so the dates never change.
import type { Event, Me, Wedding } from '@mmm/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getMe } from '@/features/auth/api';
import { listEvents } from '@/features/events/api';
import { getWedding } from '@/features/wedding/api';
import { setReducedMotion } from '@/test/browserStandIns';
import { getDashboard } from './api';
import { DashboardPage } from './DashboardPage';
import { buildDummyDashboard, type FixtureState } from './dummy/dashboardFixtures';

vi.mock('@/features/auth/api', () => ({ getMe: vi.fn() }));
vi.mock('./api', () => ({ getDashboard: vi.fn() }));
vi.mock('@/features/wedding/api', () => ({ getWedding: vi.fn() }));
vi.mock('@/features/events/api', () => ({ listEvents: vi.fn() }));
const getMeMock = vi.mocked(getMe);
const getDashboardMock = vi.mocked(getDashboard);

// 29 November 2026, noon in India: the wedding is 90 days away, on 27 February 2027.
const NOW = new Date('2026-11-29T06:30:00Z');

const riya: Me = {
  user: { id: 'u1', name: 'Riya Sharma', email: 'riya@example.com', emailVerified: false },
};

function showState(state: FixtureState) {
  getDashboardMock.mockImplementation(() => Promise.resolve(buildDummyDashboard(state, NOW)));
}

function renderDashboard() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW);
  // Numbers show their final value at once, so the tests can read them.
  setReducedMotion(true);
  getMeMock.mockResolvedValue(riya);
});

afterEach(() => {
  vi.useRealTimers();
  getDashboardMock.mockReset();
});

describe('Dashboard', () => {
  it('shows the normal dummy data', async () => {
    showState('normal');
    renderDashboard();

    expect(await screen.findByRole('heading', { name: 'Riya & Arjun', level: 1 })).toBeTruthy();
    expect(await screen.findByText('Namaste, Riya')).toBeTruthy();
    expect(screen.getByText('27 February 2027 · Patna')).toBeTruthy();
    expect(screen.getByText('Next: Tilak in 35 days')).toBeTruthy();
    // The days-to-go box: the number, then the two lines (shown in capitals by CSS).
    expect(screen.getByText('90')).toBeTruthy();
    expect(screen.getByText('days to go')).toBeTruthy();
    expect(screen.getByText('Until main wedding')).toBeTruthy();
    // 61 of 142 families replied.
    expect(screen.getByText('of 142')).toBeTruthy();
    expect(screen.getAllByText('61').length).toBeGreaterThan(0);
    expect(screen.getByText('Overdue 3')).toBeTruthy();
    expect(screen.getByText('3 days late')).toBeTruthy();
    expect(screen.getByText('28% used')).toBeTruthy();
    expect(screen.getByText('₹15,00,000')).toBeTruthy();
    expect(screen.getByText('6 booked of 9')).toBeTruthy();
    // The checklist shows 5 of 6 steps done; the main button is for the first step not done.
    expect(screen.getByText('5 of 6 done')).toBeTruthy();
    expect(
      screen.getAllByRole('link', { name: 'Send to 22 families' })[0]?.getAttribute('href'),
    ).toBe('/app/invitations');
    // Steps follow the Stitch order.
    const pills = screen.getAllByRole('link', {
      name: /^(Add events|Add guests|Pick a theme|Publish website|Set budget|Send invitations)/,
    });
    expect(pills.map((pill) => pill.textContent?.replace(/\(done\)$/, ''))).toEqual([
      'Add events',
      'Add guests',
      'Pick a theme',
      'Publish website',
      'Set budget',
      'Send invitations',
    ]);
    // Four events are in the row, plus two more to scroll to.
    expect(
      screen.getAllByRole('heading', {
        level: 3,
        name: /^(Tilak|Haldi|Mehndi|Baraat|Vivaah|Reception)$/,
      }),
    ).toHaveLength(6);
  });

  it('capitalises the name in the greeting', async () => {
    getMeMock.mockResolvedValue({ user: { ...riya.user, name: 'riya sharma' } });
    showState('normal');
    renderDashboard();
    expect(await screen.findByText('Namaste, Riya')).toBeTruthy();
  });

  it('points the main setup button at the first step not done', async () => {
    getDashboardMock.mockImplementation(() => {
      const data = buildDummyDashboard('normal', NOW);
      data.checklist = { ...data.checklist, invitationsSent: true, websitePublished: false };
      return Promise.resolve(data);
    });
    renderDashboard();
    await screen.findByRole('heading', { name: 'Riya & Arjun' });
    const buttons = screen.getAllByRole('link', { name: 'Publish website' });
    expect(buttons.map((link) => link.getAttribute('href'))).toContain('/app/settings');
    expect(buttons).toHaveLength(2);
  });

  it('opens the right pages from its cards and buttons', async () => {
    showState('normal');
    renderDashboard();
    await screen.findByRole('heading', { name: 'Riya & Arjun' });

    const href = (name: string | RegExp) => screen.getByRole('link', { name }).getAttribute('href');
    expect(href('Tasks')).toBe('/app/tasks');
    expect(href(/View all tasks/)).toBe('/app/tasks');
    expect(href('Replies')).toBe('/app/guests');
    expect(href('Remind 81 families')).toBe('/app/guests');
    expect(href('Budget')).toBe('/app/expenses');
    expect(href('Add expense')).toBe('/app/expenses');
    expect(href('Invitations')).toBe('/app/invitations');
    expect(href('Copy WhatsApp message')).toBe('/app/invitations');
    expect(href('Tilak')).toBe('/app/events/e1');
    expect(href('Show QR code')).toBe('/app/photos');
    expect(href('Add link')).toBe('/app/live');
    expect(href('Vendors')).toBe('/app/vendors');
  });

  it('opens the + Add menu with four pages', async () => {
    showState('normal');
    renderDashboard();
    const user = userEvent.setup();

    await user.click(await screen.findByRole('button', { name: /Add$/ }));

    const items = screen.getAllByRole('menuitem');
    expect(items.map((item) => item.getAttribute('href'))).toEqual([
      '/app/events',
      '/app/guests',
      '/app/tasks',
      '/app/expenses',
    ]);
  });

  it('shows a skeleton while loading', () => {
    getDashboardMock.mockImplementation(() => new Promise(() => undefined));
    renderDashboard();

    expect(screen.getByRole('status').textContent).toContain('Loading your dashboard');
  });

  it('shows an error card and tries again', async () => {
    getDashboardMock.mockRejectedValueOnce(new Error('down'));
    showState('normal');
    renderDashboard();
    const user = userEvent.setup();

    expect(await screen.findByText("We couldn't load your dashboard.")).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('heading', { name: 'Riya & Arjun' })).toBeTruthy();
  });

  it('shows next steps for a new wedding', async () => {
    showState('empty');
    renderDashboard();

    expect(await screen.findByText('Set a total budget')).toBeTruthy();
    expect(screen.getByText('Add your first event or use the Mithila template')).toBeTruthy();
    expect(screen.getByText('Add families to see replies')).toBeTruthy();
    expect(screen.getByText('No tasks yet')).toBeTruthy();
    expect(screen.getByText('Add your first vendor')).toBeTruthy();
    expect(screen.getByText('1 of 6 done')).toBeTruthy();
  });

  it('shows "Wedding completed" after the wedding and hides the checklist', async () => {
    showState('after');
    renderDashboard();

    expect(await screen.findByText('Wedding completed')).toBeTruthy();
    expect(screen.getByText('All events are done')).toBeTruthy();
    expect(screen.queryByText(/of 6 done/)).toBeNull();
  });

  it('shows "Wedding day" on the day', async () => {
    showState('weddingDay');
    renderDashboard();

    expect(await screen.findByText('Wedding day')).toBeTruthy();
    expect(screen.getByText('Today: Baraat')).toBeTruthy();
    expect(screen.getByText('Live now for guests')).toBeTruthy();
  });

  it('says in words when the budget is overspent', async () => {
    showState('overBudget');
    renderDashboard();

    expect(await screen.findByText('₹65,000 over budget')).toBeTruthy();
  });
});

describe('Dashboard with a real wedding (plans setup.md 2.7 and events.md 2.5)', () => {
  const getWeddingMock = vi.mocked(getWedding);
  const listEventsMock = vi.mocked(listEvents);

  const sita: Wedding = {
    id: 'w1',
    brideName: 'Sita',
    groomName: 'Ram',
    date: '2027-03-10',
    city: 'Darbhanga',
    theme: 'traditional',
    slug: 'sita-ram-10mar',
    websiteUrl: 'http://localhost:5173/sita-ram-10mar',
    replyToEmail: 'riya@example.com',
    websiteStatus: 'draft',
    reminderSettings: { enabled: true, firstAfterDays: 3, repeatDays: 3, maxCount: 3 },
    photos: { uploadsOpen: true, limit: 1000, count: 0 },
    createdAt: '2026-11-20T10:00:00.000Z',
    updatedAt: '2026-11-20T10:00:00.000Z',
  };

  afterEach(() => {
    vi.unstubAllEnvs();
    sessionStorage.clear();
    getWeddingMock.mockReset();
    listEventsMock.mockReset();
  });

  const realMe: Me = {
    ...riya,
    wedding: {
      id: 'w1',
      slug: 'sita-ram-10mar',
      role: 'owner',
      brideName: 'Sita',
      groomName: 'Ram',
    },
  };

  function makeEvent(extra: Partial<Event> & Pick<Event, 'id' | 'name' | 'date'>): Event {
    return {
      startTime: '10:00',
      needsDetails: false,
      schedule: [],
      counts: { invitedFamilies: 0, yes: 0, no: 0, pending: 0, peopleConfirmed: 0 },
      createdAt: '2026-11-20T10:00:00.000Z',
      updatedAt: '2026-11-20T10:00:00.000Z',
      ...extra,
    };
  }

  it('shows the real names, date, city and days left, even with the dev switch on', async () => {
    vi.stubEnv('DEV', true);
    sessionStorage.setItem('mmm.devWedding', 'on');
    getMeMock.mockResolvedValue({
      ...riya,
      wedding: { id: 'w1', slug: sita.slug, role: 'owner', brideName: 'Sita', groomName: 'Ram' },
    });
    getWeddingMock.mockResolvedValue(sita);
    listEventsMock.mockResolvedValue([]);
    showState('normal');
    renderDashboard();

    expect(await screen.findByRole('heading', { name: 'Sita & Ram', level: 1 })).toBeTruthy();
    expect(screen.getByText('10 March 2027 · Darbhanga')).toBeTruthy();
    // 29 November 2026 to 10 March 2027.
    expect(screen.getByText('101')).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Riya & Arjun' })).toBeNull();
  });

  it('shows the real upcoming events, leaves out past ones, and ticks "Add events"', async () => {
    getMeMock.mockResolvedValue(realMe);
    getWeddingMock.mockResolvedValue(sita);
    listEventsMock.mockResolvedValue([
      makeEvent({ id: 'sagun', name: 'Sagun', date: '2026-11-20', venueName: 'Home' }),
      makeEvent({ id: 'tilak', name: 'Tilak', date: '2027-01-03', venueName: 'Maurya Hotel' }),
      makeEvent({ id: 'haldi', name: 'Haldi', date: '2027-03-09', needsDetails: true }),
    ]);
    // The dummy "empty" state: no events and only 1 of 6 steps done.
    showState('empty');
    renderDashboard();

    expect(await screen.findByRole('heading', { name: 'Tilak', level: 3 })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Haldi', level: 3 })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Sagun', level: 3 })).toBeNull();
    expect(screen.getByText('2 scheduled')).toBeTruthy();
    expect(screen.getByText('Next: Tilak in 35 days')).toBeTruthy();
    // Haldi is a template event that still needs details; Tilak shows its venue.
    expect(screen.getAllByText('Needs venue')).toHaveLength(1);
    expect(screen.getByText('Maurya Hotel')).toBeTruthy();
    // "Add events" is now done: 2 of 6.
    expect(screen.getByText('2 of 6 done')).toBeTruthy();
    expect(screen.getByRole('link', { name: /^Add events.*done/ })).toBeTruthy();
  });

  it('keeps the dummy header with the fake wedding, and never asks for a real one', async () => {
    vi.stubEnv('DEV', true);
    sessionStorage.setItem('mmm.devWedding', 'on');
    showState('normal');
    renderDashboard();

    expect(await screen.findByRole('heading', { name: 'Riya & Arjun', level: 1 })).toBeTruthy();
    expect(getWeddingMock).not.toHaveBeenCalled();
    expect(listEventsMock).not.toHaveBeenCalled();
  });
});
