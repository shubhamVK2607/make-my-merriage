// The events list (grid of cards, journey strip, card menu) and the Add event panel with the real route list
// (plan events.md section 8, stage B1). The API is a fake, so each state can be shown on purpose.
// "Today" is fixed to 20 February 2027 (India), so the "in N days" chips and the past events are stable.
import { LIMITS, MITHILA_TEMPLATE, type Event, type Me, type Wedding } from '@mmm/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getMe } from '@/features/auth/api';
import { getDashboard } from '@/features/dashboard/api';
import { DASHBOARD_QUERY_KEY } from '@/features/dashboard/queryKey';
import {
  applyMithilaTemplate,
  createEvent,
  deleteEvent,
  duplicateEvent,
  getEvent,
  listEvents,
  updateEvent,
} from '@/features/events/api';
import { getWedding } from '@/features/wedding/api';
import { ApiError } from '@/lib/apiFetch';
import { routes } from '@/routes/router';
import { setReducedMotion } from '@/test/browserStandIns';

vi.mock('@/features/auth/api', () => ({ getMe: vi.fn(), logout: vi.fn() }));
vi.mock('@/features/dashboard/api', () => ({ getDashboard: vi.fn() }));
vi.mock('@/features/wedding/api', () => ({
  checkSlug: vi.fn(),
  createWedding: vi.fn(),
  getWedding: vi.fn(),
}));
vi.mock('@/features/events/api', () => ({
  listEvents: vi.fn(),
  createEvent: vi.fn(),
  updateEvent: vi.fn(),
  applyMithilaTemplate: vi.fn(),
  duplicateEvent: vi.fn(),
  deleteEvent: vi.fn(),
  getEvent: vi.fn(),
}));
const listMock = vi.mocked(listEvents);
const createMock = vi.mocked(createEvent);
const templateMock = vi.mocked(applyMithilaTemplate);
const duplicateMock = vi.mocked(duplicateEvent);
const deleteMock = vi.mocked(deleteEvent);
const getEventMock = vi.mocked(getEvent);
const updateMock = vi.mocked(updateEvent);

const me: Me = {
  user: { id: 'u1', name: 'Riya Sharma', email: 'riya@example.com', emailVerified: false },
  wedding: { id: 'w1', slug: 'riya-arjun', role: 'owner', brideName: 'Riya', groomName: 'Arjun' },
};

const wedding: Wedding = {
  id: 'w1',
  brideName: 'Riya',
  groomName: 'Arjun',
  date: '2027-02-27',
  city: 'Patna',
  theme: 'traditional',
  slug: 'riya-arjun',
  websiteUrl: 'http://localhost:5173/riya-arjun',
  replyToEmail: 'riya@example.com',
  websiteStatus: 'draft',
  reminderSettings: { enabled: true, firstAfterDays: 3, repeatDays: 3, maxCount: 3 },
  photos: { uploadsOpen: true, limit: 1000, count: 0 },
  createdAt: '2026-12-03T10:00:00.000Z',
  updatedAt: '2026-12-03T10:00:00.000Z',
};

let nextId = 1;
function makeEvent(extra: Partial<Event> & Pick<Event, 'name' | 'date' | 'startTime'>): Event {
  return {
    id: `e${nextId++}`,
    needsDetails: false,
    schedule: [],
    counts: { invitedFamilies: 0, yes: 0, no: 0, pending: 0, peopleConfirmed: 0 },
    createdAt: '2026-12-05T10:00:00.000Z',
    updatedAt: '2026-12-05T10:00:00.000Z',
    ...extra,
  };
}

const templateEvents = (): Event[] =>
  MITHILA_TEMPLATE.map((entry) =>
    makeEvent({
      name: entry.name,
      date: '2027-02-27',
      startTime: '10:00',
      needsDetails: true,
      templateKey: entry.key,
    }),
  );

/** Today is 20 February 2027: Sagun has passed, the others are coming. Two events need details. */
function sampleEvents(): Event[] {
  const items = Array.from({ length: 5 }, (_, n) => ({
    id: `i${n + 1}`,
    time: `${String(9 + n).padStart(2, '0')}:00`,
    title: `Item ${n + 1}`,
  }));
  return [
    makeEvent({ id: 'sagun', name: 'Sagun', date: '2027-02-15', startTime: '10:00' }),
    makeEvent({
      id: 'tilak',
      name: 'Tilak',
      date: '2027-02-24',
      startTime: '16:00',
      endTime: '19:00',
      venueName: 'Maurya Hotel, Patna',
      schedule: items,
    }),
    makeEvent({
      id: 'haldi',
      name: 'Haldi',
      date: '2027-02-25',
      startTime: '10:00',
      needsDetails: true,
    }),
    makeEvent({
      id: 'mehndi',
      name: 'Mehndi',
      date: '2027-02-25',
      startTime: '16:00',
      needsDetails: true,
    }),
    makeEvent({ id: 'wedding', name: 'Wedding day', date: '2027-02-27', startTime: '10:00' }),
  ];
}

/** Queries inside the card of the event with this name. */
function cardOf(name: string) {
  return within(screen.getByRole('heading', { name }).closest('article') as HTMLElement);
}

function renderEvents() {
  const router = createMemoryRouter(routes, { initialEntries: ['/app/events'] });
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return { router, queryClient };
}

const serverError = () => new ApiError(500, { code: 'SERVER_ERROR', message: 'Boom' });
const headerButton = (name: string) =>
  screen.getAllByRole('button', { name })[0] as HTMLButtonElement;

beforeEach(() => {
  // Only the date is fixed: timers, promises and animations keep running.
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2027-02-20T06:30:00Z'));
  vi.mocked(getMe).mockReset().mockResolvedValue(me);
  vi.mocked(getWedding).mockReset().mockResolvedValue(wedding);
  vi.mocked(getDashboard).mockImplementation(() => new Promise(() => undefined));
  listMock.mockReset().mockResolvedValue([]);
  createMock.mockReset();
  templateMock.mockReset();
  duplicateMock.mockReset();
  deleteMock.mockReset();
  getEventMock.mockReset();
  updateMock.mockReset();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('Events list', () => {
  it('shows 6 pulsing cards while loading, then a plain header with no couple banner', async () => {
    let resolveList: (events: Event[]) => void = () => undefined;
    listMock.mockImplementation(() => new Promise<Event[]>((resolve) => (resolveList = resolve)));
    renderEvents();

    const loading = (await screen.findByText('Loading events')).closest(
      '[role="status"]',
    ) as HTMLElement;
    expect(loading.querySelectorAll('[aria-hidden="true"] > div')).toHaveLength(6);

    resolveList(sampleEvents());
    expect(await screen.findByRole('heading', { name: 'Tilak' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Events', level: 1 })).toBeTruthy();
    expect(screen.getByText('Every ceremony, in date order.')).toBeTruthy();
    expect(screen.queryByText('Riya & Arjun')).toBeNull();
    expect(screen.queryByText('27 February 2027 · Patna')).toBeNull();
    expect(getWedding).not.toHaveBeenCalled();
  });

  it('shows a card for each event, in date order, with one link that opens the event', async () => {
    listMock.mockResolvedValue(sampleEvents());
    renderEvents();

    await screen.findByRole('heading', { name: 'Tilak' });
    const names = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
    expect(names).toEqual(['Sagun', 'Tilak', 'Haldi', 'Mehndi', 'Wedding day']);

    const tilak = cardOf('Tilak');
    const links = tilak.getAllByRole('link');
    expect(links).toHaveLength(1);
    expect(links[0]?.getAttribute('href')).toBe('/app/events/tilak');
    expect(tilak.getByText('24')).toBeTruthy();
    expect(tilak.getByText('FEB · WEDNESDAY')).toBeTruthy();
    expect(tilak.getByText('in 4 days')).toBeTruthy();
    expect(tilak.getByText('4:00 PM – 7:00 PM')).toBeTruthy();
    expect(tilak.getByText('Maurya Hotel, Patna')).toBeTruthy();
    expect(tilak.queryByText('Needs details')).toBeNull();
    expect(tilak.queryByText('Done')).toBeNull();

    // Schedule preview: the first 3 items with their times, then "+2 more", and the footer count.
    const preview = within(tilak.getByRole('list', { name: 'Schedule' }));
    expect(preview.getAllByRole('listitem').map((li) => li.textContent)).toEqual([
      '9:00 AMItem 1',
      '10:00 AMItem 2',
      '11:00 AMItem 3',
      '+2 more',
    ]);
    expect(tilak.getByText('5 schedule items')).toBeTruthy();

    // No venue, no schedule, and details missing.
    const haldi = cardOf('Haldi');
    expect(haldi.getByText('No venue yet')).toBeTruthy();
    expect(haldi.getByText('No schedule yet')).toBeTruthy();
    expect(haldi.getByText('0 schedule items')).toBeTruthy();
    expect(haldi.getByText('Needs details')).toBeTruthy();
    expect(haldi.getByText('in 5 days')).toBeTruthy();
  });

  it('a past event has a "Done" chip and no countdown, and an event today says "Today"', async () => {
    listMock.mockResolvedValue([
      ...sampleEvents(),
      makeEvent({ id: 'today', name: 'Dinner', date: '2027-02-20', startTime: '19:00' }),
    ]);
    renderEvents();

    await screen.findByRole('heading', { name: 'Sagun' });
    const sagun = cardOf('Sagun');
    expect(sagun.getByText('Done')).toBeTruthy();
    expect(sagun.queryByText(/^in \d+ days?$/)).toBeNull();
    expect(sagun.getByText('FEB · MONDAY')).toBeTruthy();
    expect(cardOf('Dinner').getByText('Today')).toBeTruthy();
    expect(cardOf('Dinner').queryByText('Done')).toBeNull();
  });

  it('the venue line shows the name, else the address, else "Map link added", else "No venue yet"', async () => {
    listMock.mockResolvedValue([
      makeEvent({
        id: 'a',
        name: 'Name only',
        date: '2027-03-01',
        startTime: '10:00',
        venueName: 'Maurya Hotel',
      }),
      makeEvent({
        id: 'b',
        name: 'Both',
        date: '2027-03-02',
        startTime: '10:00',
        venueName: 'Maurya Hotel',
        address: 'Fraser Road, Patna',
      }),
      makeEvent({
        id: 'c',
        name: 'Address only',
        date: '2027-03-03',
        startTime: '10:00',
        address: 'Fraser Road, Patna',
      }),
      makeEvent({
        id: 'd',
        name: 'Link only',
        date: '2027-03-04',
        startTime: '10:00',
        mapLink: 'https://maps.app.goo.gl/x',
      }),
      makeEvent({ id: 'e', name: 'Nothing', date: '2027-03-05', startTime: '10:00' }),
    ]);
    renderEvents();

    await screen.findByRole('heading', { name: 'Name only' });
    expect(cardOf('Name only').getByText('Maurya Hotel')).toBeTruthy();
    expect(cardOf('Both').getByText('Maurya Hotel')).toBeTruthy();
    expect(cardOf('Address only').getByText('Fraser Road, Patna')).toBeTruthy();
    expect(cardOf('Address only').queryByText('No venue yet')).toBeNull();
    expect(cardOf('Link only').getByText('Map link added')).toBeTruthy();
    expect(cardOf('Link only').queryByText('No venue yet')).toBeNull();
    expect(cardOf('Nothing').getByText('No venue yet')).toBeTruthy();
  });

  it('the journey strip has a dot for each date, the gaps, the days to go and the events needing details', async () => {
    listMock.mockResolvedValue(sampleEvents());
    renderEvents();

    const strip = within(await screen.findByRole('region', { name: 'Event dates' }));
    expect(strip.getByText('4 days to go')).toBeTruthy();
    expect(strip.getByText('2 need details')).toBeTruthy();
    // 15, 24, 25 and 27 February: three gaps. Two events share 25 February, so they share a dot.
    expect(strip.getAllByRole('button').map((b) => b.getAttribute('aria-label'))).toEqual([
      'Go to the event on 15 Feb',
      'Go to the event on 24 Feb',
      'Go to the event on 25 Feb',
      'Go to the event on 27 Feb',
    ]);
    expect(strip.getAllByText(/^\d+ days?$/).map((el) => el.textContent)).toEqual([
      '9 days',
      '1 day',
      '2 days',
    ]);
  });

  it('choosing a date scrolls to its card and highlights it for a moment', async () => {
    listMock.mockResolvedValue(sampleEvents());
    const scrollSpy = vi.fn();
    Element.prototype.scrollIntoView = scrollSpy;
    const user = userEvent.setup();
    renderEvents();

    await screen.findByRole('heading', { name: 'Haldi' });
    await user.click(screen.getByRole('button', { name: 'Go to the event on 25 Feb' }));

    const haldiCard = screen.getByRole('heading', { name: 'Haldi' }).closest('article');
    expect(scrollSpy).toHaveBeenCalledTimes(1);
    expect(scrollSpy.mock.contexts[0]).toBe(haldiCard);
    // Both events on that date are highlighted, no others.
    expect(haldiCard?.className).toContain('ring-burgundy/25');
    expect(screen.getByRole('heading', { name: 'Mehndi' }).closest('article')?.className).toContain(
      'ring-burgundy/25',
    );
    expect(
      screen.getByRole('heading', { name: 'Tilak' }).closest('article')?.className,
    ).not.toContain('ring-burgundy/25');
    await waitFor(() => expect(haldiCard?.className).not.toContain('ring-burgundy/25'), {
      timeout: 4000,
    });
  });

  it('shows the load error, and Try again loads the list', async () => {
    listMock.mockRejectedValueOnce(serverError());
    listMock.mockResolvedValueOnce([
      makeEvent({ name: 'Haldi', date: '2027-02-25', startTime: '10:00' }),
    ]);
    const user = userEvent.setup();
    renderEvents();

    expect(await screen.findByText('Could not load events')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('heading', { name: 'Haldi' })).toBeTruthy();
    expect(screen.queryByText('Could not load events')).toBeNull();
  });

  it('empty: the Mithila template adds 5 events, and a second run says they are all there', async () => {
    const added = templateEvents();
    listMock.mockResolvedValueOnce([]).mockResolvedValue(added);
    templateMock.mockResolvedValueOnce({ created: added, skipped: [] });
    const user = userEvent.setup();
    renderEvents();

    expect(await screen.findByRole('heading', { name: 'No events yet' })).toBeTruthy();
    expect(screen.getAllByRole('button', { name: 'Add event' })).toHaveLength(2);
    await user.click(screen.getByRole('button', { name: 'Use the Mithila template' }));

    expect(await screen.findByText('5 events added')).toBeTruthy();
    expect(await screen.findAllByText('Needs details')).toHaveLength(5);
    expect(screen.getByRole('heading', { name: 'Wedding day' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Sagun and Tilak' })).toBeTruthy();

    templateMock.mockResolvedValueOnce({
      created: [],
      skipped: MITHILA_TEMPLATE.map((entry) => entry.key),
    });
    await user.click(screen.getByRole('button', { name: 'Add Mithila events' }));
    expect(await screen.findByText('All Mithila events are already in your list.')).toBeTruthy();
  });

  it('a template that would pass the limit shows the grey notice', async () => {
    listMock.mockResolvedValue([
      makeEvent({ name: 'Haldi', date: '2027-02-25', startTime: '10:00' }),
    ]);
    templateMock.mockRejectedValue(
      new ApiError(422, {
        code: 'LIMIT_REACHED',
        message: 'Limit',
        details: { resource: 'events', limit: 30 },
      }),
    );
    const user = userEvent.setup();
    renderEvents();

    await screen.findByRole('heading', { name: 'Haldi' });
    await user.click(screen.getByRole('button', { name: 'Add Mithila events' }));
    expect(
      await screen.findByText(
        'Adding the Mithila events would pass the limit of 30 events. Remove some events first.',
      ),
    ).toBeTruthy();
  });

  it('at 30 events both buttons are disabled, with the notice', async () => {
    listMock.mockResolvedValue(
      Array.from({ length: LIMITS.eventsPerWedding }, (_, n) =>
        makeEvent({ name: `Event ${n + 1}`, date: '2027-02-25', startTime: '10:00' }),
      ),
    );
    renderEvents();

    expect(
      await screen.findByText(
        "You've reached the limit of 30 events for this wedding. Remove an event to add another.",
      ),
    ).toBeTruthy();
    expect(headerButton('Add event').disabled).toBe(true);
    expect(headerButton('Add Mithila events').disabled).toBe(true);
    // The Add card is gone too: the header button is the only "Add event" left.
    expect(screen.getAllByRole('button', { name: 'Add event' })).toHaveLength(1);
  });
});

describe('Add event panel', () => {
  beforeEach(() => setReducedMotion(true));

  async function openPanel(user: ReturnType<typeof userEvent.setup>) {
    await screen.findByRole('heading', { name: 'No events yet' });
    await user.click(headerButton('Add event'));
    return within(await screen.findByRole('dialog', { name: 'Add event' }));
  }

  it('shows the messages from the "Field errors" frame and sends nothing', async () => {
    const user = userEvent.setup();
    renderEvents();
    const panel = await openPanel(user);

    fireEvent.change(panel.getByLabelText('Start time'), { target: { value: '20:00' } });
    fireEvent.change(panel.getByLabelText('End time'), { target: { value: '18:00' } });
    await user.type(panel.getByLabelText('Map link'), 'maps.google/patna');
    await user.click(panel.getByRole('button', { name: 'Save event' }));

    expect(await panel.findByText('Enter an event name')).toBeTruthy();
    expect(panel.getByText('Choose a date')).toBeTruthy();
    expect(panel.getByText('End time must be after the start time')).toBeTruthy();
    expect(panel.getByText('Enter a full web address')).toBeTruthy();
    expect(createMock).not.toHaveBeenCalled();
  });

  it('a filled save sends the right body, closes the panel and the list refreshes', async () => {
    const sangeet = makeEvent({
      name: 'Sangeet Night',
      date: '2027-02-26',
      startTime: '19:00',
      endTime: '23:00',
      venueName: 'Maurya Hotel',
    });
    listMock.mockResolvedValueOnce([]).mockResolvedValue([sangeet]);
    createMock.mockResolvedValue(sangeet);
    const user = userEvent.setup();
    renderEvents();
    const panel = await openPanel(user);

    await user.type(panel.getByLabelText('Name'), ' Sangeet Night ');
    fireEvent.change(panel.getByLabelText('Date'), { target: { value: '2027-02-26' } });
    fireEvent.change(panel.getByLabelText('Start time'), { target: { value: '19:00' } });
    fireEvent.change(panel.getByLabelText('End time'), { target: { value: '23:00' } });
    await user.type(panel.getByLabelText('Venue name'), 'Maurya Hotel');
    await user.click(panel.getByRole('button', { name: 'Save event' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(createMock).toHaveBeenCalledWith({
      name: 'Sangeet Night',
      date: '2027-02-26',
      startTime: '19:00',
      endTime: '23:00',
      venueName: 'Maurya Hotel',
    });
    expect(await screen.findByRole('heading', { name: 'Sangeet Night' })).toBeTruthy();
  });

  it('a server error keeps what was typed and shows the red banner', async () => {
    createMock.mockRejectedValue(serverError());
    const user = userEvent.setup();
    renderEvents();
    const panel = await openPanel(user);

    await user.type(panel.getByLabelText('Name'), 'Sangeet Night');
    fireEvent.change(panel.getByLabelText('Date'), { target: { value: '2027-02-26' } });
    fireEvent.change(panel.getByLabelText('Start time'), { target: { value: '19:00' } });
    await user.click(panel.getByRole('button', { name: 'Save event' }));

    expect(
      await panel.findByText('Something went wrong on our side. Please try again.'),
    ).toBeTruthy();
    expect((panel.getByLabelText('Name') as HTMLInputElement).value).toBe('Sangeet Night');
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  it('Cancel closes the panel', async () => {
    const user = userEvent.setup();
    renderEvents();
    const panel = await openPanel(user);

    await user.click(panel.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });
});

describe('Add card', () => {
  beforeEach(() => setReducedMotion(true));

  it('ends the grid and opens the same Add event panel', async () => {
    listMock.mockResolvedValue(sampleEvents());
    const user = userEvent.setup();
    renderEvents();

    await screen.findByRole('heading', { name: 'Tilak' });
    const items = screen.getAllByRole('listitem');
    const addCard = within(items.at(-1) as HTMLElement).getByRole('button', { name: 'Add event' });
    expect(addCard.className).toContain('border-dashed');

    await user.click(addCard);
    const panel = within(await screen.findByRole('dialog', { name: 'Add event' }));
    expect((panel.getByLabelText('Name') as HTMLInputElement).value).toBe('');
  });
});

describe('Event card menu', () => {
  beforeEach(() => setReducedMotion(true));

  const menuButton = (name: string) =>
    screen.getByRole('button', { name: `Actions for ${name}` }) as HTMLButtonElement;

  it('has Edit, Duplicate and Delete, and opening it does not open the event', async () => {
    listMock.mockResolvedValue(sampleEvents());
    const user = userEvent.setup();
    const { router } = renderEvents();

    await screen.findByRole('heading', { name: 'Haldi' });
    await user.click(menuButton('Haldi'));

    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual([
      'Edit',
      'Duplicate',
      'Delete',
    ]);
    expect(router.state.location.pathname).toBe('/app/events');
  });

  it('Edit opens the existing edit panel with the event’s details', async () => {
    listMock.mockResolvedValue(sampleEvents());
    const user = userEvent.setup();
    const { router } = renderEvents();

    await screen.findByRole('heading', { name: 'Tilak' });
    await user.click(menuButton('Tilak'));
    await user.click(screen.getByRole('menuitem', { name: 'Edit' }));

    const panel = within(await screen.findByRole('dialog', { name: 'Edit event' }));
    expect((panel.getByLabelText('Name') as HTMLInputElement).value).toBe('Tilak');
    expect((panel.getByLabelText('Venue name') as HTMLInputElement).value).toBe(
      'Maurya Hotel, Patna',
    );
    expect(router.state.location.pathname).toBe('/app/events');
  });

  it('Duplicate calls the duplicate endpoint, refreshes the data and opens the copy', async () => {
    const events = sampleEvents();
    listMock.mockResolvedValue(events);
    const copy = makeEvent({
      id: 'copy1',
      name: 'Tilak (copy)',
      date: '2027-02-24',
      startTime: '16:00',
    });
    duplicateMock.mockResolvedValue(copy);
    getEventMock.mockResolvedValue(copy);
    const user = userEvent.setup();
    const { router, queryClient } = renderEvents();
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');

    await screen.findByRole('heading', { name: 'Tilak' });
    await user.click(menuButton('Tilak'));
    await user.click(screen.getByRole('menuitem', { name: 'Duplicate' }));

    await waitFor(() => expect(router.state.location.pathname).toBe('/app/events/copy1'));
    expect(duplicateMock).toHaveBeenCalledWith('tilak');
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['events'] });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: DASHBOARD_QUERY_KEY });
  });

  it('Duplicate at the limit shows a red message and stays on the list', async () => {
    listMock.mockResolvedValue(sampleEvents());
    duplicateMock.mockRejectedValue(
      new ApiError(422, {
        code: 'LIMIT_REACHED',
        message: 'Limit',
        details: { resource: 'events', limit: 30 },
      }),
    );
    const user = userEvent.setup();
    const { router } = renderEvents();

    await screen.findByRole('heading', { name: 'Tilak' });
    await user.click(menuButton('Tilak'));
    await user.click(screen.getByRole('menuitem', { name: 'Duplicate' }));

    expect(
      await screen.findByText(
        'You can add up to 30 events. Remove an event to duplicate this one.',
      ),
    ).toBeTruthy();
    expect(router.state.location.pathname).toBe('/app/events');
  });

  it('Delete asks first, then deletes and refreshes the events and the dashboard', async () => {
    const events = sampleEvents();
    listMock
      .mockResolvedValueOnce(events)
      .mockResolvedValue(events.filter((e) => e.id !== 'haldi'));
    deleteMock.mockResolvedValue(undefined);
    const user = userEvent.setup();
    const { queryClient } = renderEvents();
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');

    await screen.findByRole('heading', { name: 'Haldi' });
    await user.click(menuButton('Haldi'));
    await user.click(screen.getByRole('menuitem', { name: 'Delete' }));

    const dialog = within(await screen.findByRole('dialog', { name: 'Delete Haldi?' }));
    expect(deleteMock).not.toHaveBeenCalled();
    await user.click(dialog.getByRole('button', { name: 'Delete event' }));

    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Haldi' })).toBeNull());
    expect(deleteMock).toHaveBeenCalledWith('haldi');
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['events'] });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: DASHBOARD_QUERY_KEY });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(screen.getByRole('heading', { name: 'Mehndi' })).toBeTruthy();
  });

  it('Cancel in the delete dialog keeps the event and deletes nothing', async () => {
    listMock.mockResolvedValue(sampleEvents());
    const user = userEvent.setup();
    renderEvents();

    await screen.findByRole('heading', { name: 'Haldi' });
    await user.click(menuButton('Haldi'));
    await user.click(screen.getByRole('menuitem', { name: 'Delete' }));
    const dialog = within(await screen.findByRole('dialog', { name: 'Delete Haldi?' }));
    await user.click(dialog.getByRole('button', { name: 'Cancel' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(deleteMock).not.toHaveBeenCalled();
    expect(screen.getByRole('heading', { name: 'Haldi' })).toBeTruthy();
  });

  it('works with the keyboard: Enter opens it, the arrows move, Enter chooses, Escape closes', async () => {
    listMock.mockResolvedValue(sampleEvents());
    const user = userEvent.setup();
    const { router } = renderEvents();

    await screen.findByRole('heading', { name: 'Haldi' });
    menuButton('Haldi').focus();
    await user.keyboard('{Enter}');
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Edit' }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(menuButton('Haldi'));

    await user.keyboard('{Enter}{ArrowDown}{ArrowDown}{Enter}');
    expect(await screen.findByRole('dialog', { name: 'Delete Haldi?' })).toBeTruthy();
    expect(router.state.location.pathname).toBe('/app/events');
  });
});
