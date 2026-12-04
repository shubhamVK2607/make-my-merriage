// The events list and the Add event panel with the real route list (plan events.md section 8, stage B1).
// The API is a fake, so each state from the Stitch frames can be shown on purpose.
import { LIMITS, MITHILA_TEMPLATE, type Event, type Me, type Wedding } from '@mmm/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getMe } from '@/features/auth/api';
import { getDashboard } from '@/features/dashboard/api';
import { applyMithilaTemplate, createEvent, listEvents } from '@/features/events/api';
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
}));
const listMock = vi.mocked(listEvents);
const createMock = vi.mocked(createEvent);
const templateMock = vi.mocked(applyMithilaTemplate);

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
  return router;
}

const serverError = () => new ApiError(500, { code: 'SERVER_ERROR', message: 'Boom' });
const headerButton = (name: string) =>
  screen.getAllByRole('button', { name })[0] as HTMLButtonElement;

beforeEach(() => {
  vi.mocked(getMe).mockReset().mockResolvedValue(me);
  vi.mocked(getWedding).mockReset().mockResolvedValue(wedding);
  vi.mocked(getDashboard).mockImplementation(() => new Promise(() => undefined));
  listMock.mockReset().mockResolvedValue([]);
  createMock.mockReset();
  templateMock.mockReset();
});

describe('Events list', () => {
  it('shows the skeleton, then the couple banner and the events grouped by date', async () => {
    let resolveList: (events: Event[]) => void = () => undefined;
    listMock.mockImplementation(() => new Promise<Event[]>((resolve) => (resolveList = resolve)));
    renderEvents();

    expect(await screen.findByText('Loading events')).toBeTruthy();
    resolveList([
      makeEvent({
        id: 'tilak',
        name: 'Tilak',
        date: '2027-02-24',
        startTime: '16:00',
        endTime: '19:00',
        venueName: 'Maurya Hotel, Patna',
      }),
      makeEvent({ name: 'Haldi', date: '2027-02-25', startTime: '10:00' }),
      makeEvent({ name: 'Mehndi', date: '2027-02-25', startTime: '16:00' }),
    ]);

    const first = await screen.findByRole('heading', { name: '24 February 2027' });
    const second = screen.getByRole('heading', { name: '25 February 2027' });
    const firstGroup = within(first.closest('li') as HTMLElement);
    const secondGroup = within(second.closest('li') as HTMLElement);

    const tilak = firstGroup.getByRole('link');
    expect(tilak.getAttribute('href')).toBe('/app/events/tilak');
    expect(within(tilak).getByText('4:00 PM – 7:00 PM')).toBeTruthy();
    expect(within(tilak).getByText('Maurya Hotel, Patna')).toBeTruthy();
    expect(secondGroup.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Haldi',
      'Mehndi',
    ]);
    expect(secondGroup.getAllByText('No venue yet')).toHaveLength(2);

    expect(screen.getByText('Riya & Arjun')).toBeTruthy();
    expect(screen.getByText('27 February 2027 · Patna')).toBeTruthy();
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

  it('empty: the Mithila template adds 11 events, and a second run says they are all there', async () => {
    const added = templateEvents();
    listMock.mockResolvedValueOnce([]).mockResolvedValue(added);
    templateMock.mockResolvedValueOnce({ created: added, skipped: [] });
    const user = userEvent.setup();
    renderEvents();

    expect(await screen.findByRole('heading', { name: 'No events yet' })).toBeTruthy();
    expect(screen.getAllByRole('button', { name: 'Add event' })).toHaveLength(2);
    await user.click(screen.getByRole('button', { name: 'Use the Mithila template' }));

    expect(await screen.findByText('11 events added')).toBeTruthy();
    expect(await screen.findAllByText('Needs date and venue')).toHaveLength(11);
    expect(screen.getByRole('heading', { name: 'Vidai' })).toBeTruthy();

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
