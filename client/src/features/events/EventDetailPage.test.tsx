// The event page with the real route list (plan events.md section 8, stage B2): info cards and schedule, adding,
// editing and deleting schedule items, Edit, Delete and "Event not found". The API is a fake.
import type { Event, Me, ScheduleItem, Wedding } from '@mmm/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getMe } from '@/features/auth/api';
import { getAppConfig } from '@/features/config/api';
import { getDashboard } from '@/features/dashboard/api';
import {
  deleteEvent,
  duplicateEvent,
  getEvent,
  listEvents,
  replaceSchedule,
  updateEvent,
} from '@/features/events/api';
import { getWedding } from '@/features/wedding/api';
import { ApiError } from '@/lib/apiFetch';
import { routes } from '@/routes/router';
import { setReducedMotion } from '@/test/browserStandIns';

vi.mock('@/features/auth/api', () => ({ getMe: vi.fn(), logout: vi.fn() }));
vi.mock('@/features/config/api', () => ({ getAppConfig: vi.fn() }));
vi.mock('@/features/dashboard/api', () => ({ getDashboard: vi.fn() }));
vi.mock('@/features/wedding/api', () => ({
  checkSlug: vi.fn(),
  createWedding: vi.fn(),
  getWedding: vi.fn(),
}));
vi.mock('@/features/events/api', () => ({
  listEvents: vi.fn(),
  getEvent: vi.fn(),
  createEvent: vi.fn(),
  updateEvent: vi.fn(),
  replaceSchedule: vi.fn(),
  deleteEvent: vi.fn(),
  duplicateEvent: vi.fn(),
  applyMithilaTemplate: vi.fn(),
}));
const getEventMock = vi.mocked(getEvent);
const scheduleMock = vi.mocked(replaceSchedule);
const updateMock = vi.mocked(updateEvent);
const deleteMock = vi.mocked(deleteEvent);
const duplicateMock = vi.mocked(duplicateEvent);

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

const ID = '64b7f0c2a1b2c3d4e5f60789';

function makeHaldi(extra: Partial<Event> = {}): Event {
  return {
    id: ID,
    name: 'Haldi',
    date: '2027-02-25',
    startTime: '10:00',
    endTime: '13:00',
    venueName: 'Courtyard, Boring Road',
    address: 'Boring Road, Patna, Bihar 800001',
    mapLink: 'https://maps.app.goo.gl/x',
    description: 'Morning turmeric ceremony with close family, followed by lunch.',
    dressCode: 'Yellows & pastels',
    needsDetails: false,
    templateKey: 'mithila.haldi',
    schedule: [
      { id: 's1', time: '10:00', title: 'Guests arrive', note: 'Thandai at the entrance' },
      { id: 's2', time: '10:30', title: 'Haldi ceremony begins' },
      { id: 's3', time: '12:30', title: 'Lunch' },
    ],
    counts: { invitedFamilies: 0, yes: 0, no: 0, pending: 0, peopleConfirmed: 0 },
    createdAt: '2026-12-05T10:00:00.000Z',
    updatedAt: '2026-12-05T10:00:00.000Z',
    ...extra,
  };
}

/** After a change, reading the event again gives the saved one, as on the real server. */
function serverSaves(saved: Event) {
  getEventMock.mockResolvedValue(saved);
  return saved;
}

/** The server's answer to a schedule PUT: new ids, in the order sent. */
function withSchedule(event: Event, items: Omit<ScheduleItem, 'id'>[]): Event {
  return { ...event, schedule: items.map((item, index) => ({ id: `n${index}`, ...item })) };
}

function renderDetail(path = `/app/events/${ID}`) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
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

const notFound = () => new ApiError(404, { code: 'NOT_FOUND', message: 'Not found' });

beforeEach(() => {
  // Dialogs and the panel open and close at once, so the tests need no waiting for slides.
  setReducedMotion(true);
  vi.mocked(getMe).mockReset().mockResolvedValue(me);
  vi.mocked(getWedding).mockReset().mockResolvedValue(wedding);
  // No Google Maps key unless a test gives one: the Venue card shows its picture.
  vi.mocked(getAppConfig).mockReset().mockResolvedValue({ googleMapsEmbedKey: null });
  vi.mocked(getDashboard).mockImplementation(() => new Promise(() => undefined));
  vi.mocked(listEvents).mockReset().mockResolvedValue([]);
  getEventMock.mockReset().mockResolvedValue(makeHaldi());
  scheduleMock.mockReset();
  updateMock.mockReset();
  deleteMock.mockReset();
  duplicateMock.mockReset();
});

describe('Event detail', () => {
  it('shows the header card, the chips, the schedule in time order and the Venue card', async () => {
    renderDetail();

    expect(await screen.findByRole('heading', { name: 'Haldi', level: 1 })).toBeTruthy();
    expect(
      screen.getByText('Morning turmeric ceremony with close family, followed by lunch.'),
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Edit' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Delete' })).toBeTruthy();

    // Chips: date with the weekday, time with how long, dress code.
    const chips = within(screen.getByRole('list', { name: 'Date, time and dress code' }));
    expect(chips.getByText('Thursday, 25 February 2027')).toBeTruthy();
    expect(chips.getByText('10:00 AM – 1:00 PM · 3 hours')).toBeTruthy();
    expect(chips.getByText('Dress code: Yellows & pastels')).toBeTruthy();
    expect(chips.queryByText('Needs date and venue')).toBeNull();

    expect(screen.getByText('3 items')).toBeTruthy();
    const rows = within(screen.getByRole('list', { name: 'Schedule items' })).getAllByRole(
      'listitem',
    );
    expect(rows.map((row) => row.textContent)).toEqual([
      expect.stringContaining('10:00 AMGuests arriveThandai at the entrance'),
      expect.stringContaining('10:30 AMHaldi ceremony begins'),
      expect.stringContaining('12:30 PMLunch'),
    ]);

    const venue = within(screen.getByRole('region', { name: 'Venue' }));
    expect(venue.getByText('Courtyard, Boring Road')).toBeTruthy();
    expect(venue.getByText('Boring Road, Patna, Bihar 800001')).toBeTruthy();
  });

  it('Open in Google Maps uses the saved map link and opens a new tab safely', async () => {
    renderDetail();

    const link = await screen.findByRole('link', { name: /Open in Google Maps/ });
    expect(link.getAttribute('href')).toBe('https://maps.app.goo.gl/x');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('with an address but no saved link, Open in Google Maps is the Google Maps search link', async () => {
    getEventMock.mockResolvedValue(makeHaldi({ mapLink: undefined }));
    renderDetail();

    const link = await screen.findByRole('link', { name: /Open in Google Maps/ });
    expect(link.getAttribute('href')).toBe(
      'https://www.google.com/maps/search/?api=1&query=Courtyard%2C%20Boring%20Road%2C%20Boring%20Road%2C%20Patna%2C%20Bihar%20800001',
    );
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('with a key and an address shows the Google map frame, and the button stays', async () => {
    vi.mocked(getAppConfig).mockResolvedValue({ googleMapsEmbedKey: 'FAKE_key-123' });
    renderDetail();

    const frame = await screen.findByTitle(
      'Map of Courtyard, Boring Road, Boring Road, Patna, Bihar 800001',
    );
    expect(frame.getAttribute('src')).toBe(
      'https://www.google.com/maps/embed/v1/place?key=FAKE_key-123&q=Courtyard%2C%20Boring%20Road%2C%20Boring%20Road%2C%20Patna%2C%20Bihar%20800001',
    );
    expect(frame.getAttribute('loading')).toBe('lazy');
    expect(screen.getByRole('link', { name: /Open in Google Maps/ })).toBeTruthy();
    // The config is asked once.
    expect(getAppConfig).toHaveBeenCalledTimes(1);
  });

  it('with a key and a venue name only shows the frame and a button that searches the same text', async () => {
    vi.mocked(getAppConfig).mockResolvedValue({ googleMapsEmbedKey: 'FAKE_key-123' });
    getEventMock.mockResolvedValue(makeHaldi({ address: undefined, mapLink: undefined }));
    renderDetail();

    const frame = await screen.findByTitle('Map of Courtyard, Boring Road');
    expect(frame.getAttribute('src')).toContain('&q=Courtyard%2C%20Boring%20Road');
    const link = screen.getByRole('link', { name: /Open in Google Maps/ });
    expect(link.getAttribute('href')).toBe(
      'https://www.google.com/maps/search/?api=1&query=Courtyard%2C%20Boring%20Road',
    );
  });

  it('without a key keeps the picture and the button', async () => {
    renderDetail();

    expect(await screen.findByRole('link', { name: /Open in Google Maps/ })).toBeTruthy();
    expect(screen.queryByTitle(/^Map of/)).toBeNull();
    expect(within(screen.getByRole('region', { name: 'Venue' })).queryByTitle(/./)).toBeNull();
  });

  it('when the config cannot be read keeps the picture and the button', async () => {
    vi.mocked(getAppConfig).mockRejectedValue(
      new ApiError(500, { code: 'SERVER_ERROR', message: 'Boom' }),
    );
    renderDetail();

    expect(await screen.findByRole('link', { name: /Open in Google Maps/ })).toBeTruthy();
    expect(screen.queryByTitle(/^Map of/)).toBeNull();
  });

  it('with a key but no venue name and no address shows no frame, only "No venue yet"', async () => {
    vi.mocked(getAppConfig).mockResolvedValue({ googleMapsEmbedKey: 'FAKE_key-123' });
    getEventMock.mockResolvedValue(
      makeHaldi({ venueName: undefined, address: undefined, mapLink: undefined }),
    );
    renderDetail();

    expect(await screen.findByText('No venue yet')).toBeTruthy();
    expect(screen.queryByTitle(/^Map of/)).toBeNull();
  });

  it('with a venue name only (no address, no link) shows the venue and the search button', async () => {
    getEventMock.mockResolvedValue(makeHaldi({ address: undefined, mapLink: undefined }));
    renderDetail();

    const venue = within(await screen.findByRole('region', { name: 'Venue' }));
    expect(venue.getByText('Courtyard, Boring Road')).toBeTruthy();
    expect(screen.getByRole('link', { name: /Open in Google Maps/ }).getAttribute('href')).toBe(
      'https://www.google.com/maps/search/?api=1&query=Courtyard%2C%20Boring%20Road',
    );
  });

  it('with no venue at all shows "No venue yet" and no button; chips drop the duration and dress code', async () => {
    getEventMock.mockResolvedValue(
      makeHaldi({
        endTime: undefined,
        venueName: undefined,
        address: undefined,
        mapLink: undefined,
        dressCode: undefined,
        needsDetails: true,
        schedule: [],
      }),
    );
    renderDetail();

    const venue = within(await screen.findByRole('region', { name: 'Venue' }));
    expect(venue.getByText('No venue yet')).toBeTruthy();
    expect(screen.queryByRole('link', { name: /Open in Google Maps/ })).toBeNull();

    const chips = within(screen.getByRole('list', { name: 'Date, time and dress code' }));
    expect(chips.getByText('Needs date and venue')).toBeTruthy();
    expect(chips.getByText('10:00 AM')).toBeTruthy();
    expect(chips.queryByText(/hours?$/)).toBeNull();
    expect(chips.queryByText(/Dress code/)).toBeNull();
    expect(screen.getByRole('heading', { name: 'No schedule items yet' })).toBeTruthy();
  });

  it('the header has no gradient hero and the info cards are gone', async () => {
    renderDetail();
    await screen.findByRole('heading', { name: 'Haldi', level: 1 });
    expect(screen.queryByLabelText('Date, time and place')).toBeNull();
    // The name sits on a white card, not on the burgundy gradient.
    const card = screen.getByRole('heading', { name: 'Haldi', level: 1 }).closest('section');
    expect(card?.className).toContain('bg-white');
    expect(card?.className).not.toContain('from-burgundy');
  });

  it('adding an item sends the whole list in time order', async () => {
    const haldi = makeHaldi();
    const sent = [
      { time: '10:00', title: 'Guests arrive', note: 'Thandai at the entrance' },
      { time: '10:30', title: 'Haldi ceremony begins' },
      { time: '11:45', title: 'Folk songs', note: 'In the courtyard' },
      { time: '12:30', title: 'Lunch' },
    ];
    scheduleMock.mockImplementation(() => Promise.resolve(serverSaves(withSchedule(haldi, sent))));
    const user = userEvent.setup();
    renderDetail();

    await user.click(await screen.findByRole('button', { name: 'Add item' }));
    const form = within(screen.getByRole('form', { name: 'Schedule item' }));
    fireEvent.change(form.getByLabelText('Time'), { target: { value: '11:45' } });
    await user.type(form.getByLabelText('Title'), ' Folk songs ');
    await user.type(form.getByLabelText('Note'), 'In the courtyard');
    await user.click(form.getByRole('button', { name: 'Save item' }));

    await waitFor(() => expect(scheduleMock).toHaveBeenCalledWith(ID, sent));
    expect(await screen.findByText('4 items')).toBeTruthy();
    expect(screen.queryByRole('form', { name: 'Schedule item' })).toBeNull();
  });

  it('shows the item messages and sends nothing when the form is empty', async () => {
    const user = userEvent.setup();
    renderDetail();

    await user.click(await screen.findByRole('button', { name: 'Add item' }));
    const form = within(screen.getByRole('form', { name: 'Schedule item' }));
    await user.click(form.getByRole('button', { name: 'Save item' }));

    expect(await form.findByText('Choose a time')).toBeTruthy();
    expect(form.getByText('Enter a title')).toBeTruthy();
    expect(scheduleMock).not.toHaveBeenCalled();
  });

  it('keeps the typed item and says so when the save fails', async () => {
    scheduleMock.mockRejectedValue(new ApiError(500, { code: 'SERVER_ERROR', message: 'Boom' }));
    const user = userEvent.setup();
    renderDetail();

    await user.click(await screen.findByRole('button', { name: 'Edit item: Lunch' }));
    const form = within(screen.getByRole('form', { name: 'Schedule item' }));
    const title = form.getByLabelText('Title');
    await user.clear(title);
    await user.type(title, 'Lunch and refreshments');
    await user.click(form.getByRole('button', { name: 'Save item' }));

    expect(
      await form.findByText('Something went wrong on our side. Please try again.'),
    ).toBeTruthy();
    expect((form.getByLabelText('Title') as HTMLInputElement).value).toBe('Lunch and refreshments');
    expect(scheduleMock).toHaveBeenCalledWith(ID, [
      { time: '10:00', title: 'Guests arrive', note: 'Thandai at the entrance' },
      { time: '10:30', title: 'Haldi ceremony begins' },
      { time: '12:30', title: 'Lunch and refreshments' },
    ]);
  });

  it('asks before deleting an item, then sends the list without it', async () => {
    const haldi = makeHaldi();
    const rest = [
      { time: '10:00', title: 'Guests arrive', note: 'Thandai at the entrance' },
      { time: '12:30', title: 'Lunch' },
    ];
    scheduleMock.mockImplementation(() => Promise.resolve(serverSaves(withSchedule(haldi, rest))));
    const user = userEvent.setup();
    renderDetail();

    await user.click(
      await screen.findByRole('button', { name: 'Delete item: Haldi ceremony begins' }),
    );
    const dialog = within(await screen.findByRole('dialog', { name: 'Delete this item?' }));
    expect(dialog.getByText('‘Haldi ceremony begins’ will be removed.')).toBeTruthy();
    expect(scheduleMock).not.toHaveBeenCalled();

    await user.click(dialog.getByRole('button', { name: 'Delete item' }));
    await waitFor(() => expect(scheduleMock).toHaveBeenCalledWith(ID, rest));
    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Delete this item?' })).toBeNull(),
    );
    expect(screen.getByText('2 items')).toBeTruthy();
  });

  it('Edit shows "Usually held at" and sends only the changed fields', async () => {
    const haldi = makeHaldi();
    updateMock.mockImplementation(() =>
      Promise.resolve(serverSaves({ ...haldi, venueName: 'Maurya Hotel', dressCode: undefined })),
    );
    const user = userEvent.setup();
    renderDetail();

    await user.click(await screen.findByRole('button', { name: 'Edit' }));
    const panel = within(await screen.findByRole('dialog', { name: 'Edit event' }));
    expect(panel.getByText('Usually held at: both sides')).toBeTruthy();
    expect((panel.getByLabelText('Name') as HTMLInputElement).value).toBe('Haldi');

    const venue = panel.getByLabelText('Venue name');
    await user.clear(venue);
    await user.type(venue, 'Maurya Hotel');
    await user.clear(panel.getByLabelText('Dress code'));
    await user.click(panel.getByRole('button', { name: 'Save event' }));

    await waitFor(() =>
      expect(updateMock).toHaveBeenCalledWith(ID, { venueName: 'Maurya Hotel', dressCode: null }),
    );
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Edit event' })).toBeNull());
    expect(await screen.findByText('Maurya Hotel')).toBeTruthy();
  });

  it('Delete asks first, then lands on the events list', async () => {
    deleteMock.mockResolvedValue(undefined);
    const user = userEvent.setup();
    const router = renderDetail();

    await user.click(await screen.findByRole('button', { name: 'Delete' }));
    const dialog = within(await screen.findByRole('dialog', { name: 'Delete Haldi?' }));
    expect(dialog.getByText('Its details and schedule will be removed.')).toBeTruthy();
    await user.click(dialog.getByRole('button', { name: 'Delete event' }));

    await waitFor(() => expect(router.state.location.pathname).toBe('/app/events'));
    expect(deleteMock).toHaveBeenCalledWith(ID);
    expect(await screen.findByRole('heading', { name: 'Events', level: 1 })).toBeTruthy();
    expect(screen.queryByText('Event not found')).toBeNull();
  });

  it('Cancel in the delete dialog deletes nothing', async () => {
    const user = userEvent.setup();
    renderDetail();

    await user.click(await screen.findByRole('button', { name: 'Delete' }));
    const dialog = within(await screen.findByRole('dialog', { name: 'Delete Haldi?' }));
    await user.click(dialog.getByRole('button', { name: 'Cancel' }));

    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Delete Haldi?' })).toBeNull());
    expect(deleteMock).not.toHaveBeenCalled();
  });

  it('Duplicate opens the copy', async () => {
    const copy = makeHaldi({ id: '64b7f0c2a1b2c3d4e5f60790', name: 'Haldi (copy)' });
    duplicateMock.mockResolvedValue(copy);
    getEventMock.mockImplementation((id) => Promise.resolve(id === copy.id ? copy : makeHaldi()));
    const user = userEvent.setup();
    const router = renderDetail();

    await user.click(await screen.findByRole('button', { name: 'Duplicate' }));

    expect(await screen.findByRole('heading', { name: 'Haldi (copy)', level: 1 })).toBeTruthy();
    expect(router.state.location.pathname).toBe(`/app/events/${copy.id}`);
  });

  it('shows "Event not found" for a deleted event and for an address with no real id', async () => {
    getEventMock.mockRejectedValue(notFound());
    renderDetail();
    expect(await screen.findByRole('heading', { name: 'Event not found' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Back to Events' }).getAttribute('href')).toBe(
      '/app/events',
    );
  });

  it('shows "Event not found" when the server says the id is malformed', async () => {
    getEventMock.mockRejectedValue(new ApiError(400, { code: 'BAD_REQUEST', message: 'Bad id' }));
    renderDetail('/app/events/abc');
    expect(await screen.findByRole('heading', { name: 'Event not found' })).toBeTruthy();
  });
});
