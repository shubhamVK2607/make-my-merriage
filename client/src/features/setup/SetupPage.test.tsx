// The wedding setup flow with the real route list (plan setup.md section 8). The API is a fake, so each
// state from the Stitch frames can be shown on purpose. Address checks answer through a promise the test
// controls, so "checking" can be seen before "available".
import type { Me, SlugCheck, Wedding } from '@mmm/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getMe } from '@/features/auth/api';
import { getDashboard } from '@/features/dashboard/api';
import { checkSlug, createWedding, getWedding } from '@/features/wedding/api';
import { ApiError } from '@/lib/apiFetch';
import { routes } from '@/routes/router';

vi.mock('@/features/auth/api', () => ({ getMe: vi.fn(), logout: vi.fn() }));
vi.mock('@/features/dashboard/api', () => ({ getDashboard: vi.fn() }));
vi.mock('@/features/wedding/api', () => ({
  checkSlug: vi.fn(),
  createWedding: vi.fn(),
  getWedding: vi.fn(),
}));
const getMeMock = vi.mocked(getMe);
const checkSlugMock = vi.mocked(checkSlug);
const createMock = vi.mocked(createWedding);
const getWeddingMock = vi.mocked(getWedding);

const riya: Me = {
  user: { id: 'u1', name: 'Riya Sharma', email: 'riya@example.com', emailVerified: false },
};

const wedding: Wedding = {
  id: 'w1',
  brideName: 'Riya',
  groomName: 'Arjun',
  date: '2027-02-27',
  city: 'Patna',
  theme: 'traditional',
  slug: 'riya-arjun-27feb',
  websiteUrl: 'http://localhost:5173/riya-arjun-27feb',
  replyToEmail: 'riya@example.com',
  websiteStatus: 'draft',
  reminderSettings: { enabled: true, firstAfterDays: 3, repeatDays: 3, maxCount: 3 },
  photos: { uploadsOpen: true, limit: 1000, count: 0 },
  createdAt: '2026-12-03T10:00:00.000Z',
  updatedAt: '2026-12-03T10:00:00.000Z',
};

const withWedding: Me = {
  ...riya,
  wedding: { id: 'w1', slug: wedding.slug, role: 'owner', brideName: 'Riya', groomName: 'Arjun' },
};

function answer(slug: string, extra: Partial<SlugCheck> = {}): SlugCheck {
  return { slug, available: true, websiteUrl: `http://localhost:5173/${slug}`, ...extra };
}

function renderSetup() {
  const router = createMemoryRouter(routes, { initialEntries: ['/app/setup'] });
  const visited: string[] = [];
  router.subscribe((state) => visited.push(state.location.pathname));
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return { router, visited };
}

const button = (name: string) => screen.getByRole('button', { name }) as HTMLButtonElement;
const field = (label: string) => screen.getByLabelText(label) as HTMLInputElement;

async function fillStepOne(user: ReturnType<typeof userEvent.setup>, date = '2027-02-27') {
  await screen.findByRole('heading', { name: 'Your wedding' });
  await user.type(field("Bride's name"), 'Riya');
  await user.type(field("Groom's name"), 'Arjun');
  fireEvent.change(field('Wedding date'), { target: { value: date } });
  await user.type(field('City'), 'Patna');
}

async function goToStepThree(user: ReturnType<typeof userEvent.setup>) {
  await fillStepOne(user);
  await user.click(button('Continue'));
  await screen.findByText('This address is available.');
  await user.click(button('Continue'));
  await screen.findByRole('heading', { name: 'Pick a look' });
}

beforeEach(() => {
  getMeMock.mockReset().mockResolvedValue(riya);
  checkSlugMock.mockReset().mockImplementation((slug) => Promise.resolve(answer(slug)));
  createMock.mockReset();
  getWeddingMock.mockReset().mockResolvedValue(wedding);
  vi.mocked(getDashboard).mockImplementation(() => new Promise(() => undefined));
});

describe('Setup, step 1', () => {
  it('Continue with nothing typed shows the four messages', async () => {
    const user = userEvent.setup();
    renderSetup();
    await screen.findByRole('heading', { name: 'Your wedding' });

    await user.click(button('Continue'));

    expect(await screen.findByText("Enter the bride's name")).toBeTruthy();
    expect(screen.getByText("Enter the groom's name")).toBeTruthy();
    expect(screen.getByText('Choose the wedding date')).toBeTruthy();
    expect(screen.getByText('Enter the city')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Your wedding' })).toBeTruthy();
  });

  it('a past date shows the grey notice and does not block', async () => {
    const user = userEvent.setup();
    renderSetup();
    await fillStepOne(user, '2020-01-15');

    expect(screen.getByText('This date has already passed. You can still continue.')).toBeTruthy();
    await user.click(button('Continue'));
    expect(await screen.findByRole('heading', { name: 'Your website address' })).toBeTruthy();
  });
});

describe('Setup, step 2', () => {
  it('fills the address, shows checking then available, and only then allows Continue', async () => {
    let resolveCheck: (value: SlugCheck) => void = () => undefined;
    checkSlugMock.mockImplementation(
      () => new Promise<SlugCheck>((resolve) => (resolveCheck = resolve)),
    );
    const user = userEvent.setup();
    renderSetup();
    await fillStepOne(user);
    await user.click(button('Continue'));

    expect(field('Wedding website link').value).toBe('riya-arjun-27feb');
    expect(field('Email for guest replies').value).toBe('riya@example.com');
    expect(screen.getByText('Checking if this address is free...')).toBeTruthy();
    expect(button('Continue').disabled).toBe(true);

    await waitFor(() =>
      expect(checkSlugMock).toHaveBeenCalledWith('riya-arjun-27feb', expect.anything()),
    );
    resolveCheck(answer('riya-arjun-27feb'));

    expect(await screen.findByText('This address is available.')).toBeTruthy();
    expect(button('Continue').disabled).toBe(false);
  });

  it('taken shows suggestion chips; a chip fills the field and is checked again', async () => {
    checkSlugMock.mockImplementation((slug) =>
      Promise.resolve(
        slug === 'riya-arjun-27feb'
          ? answer(slug, {
              available: false,
              reason: 'taken',
              suggestions: ['riya-arjun-27feb-2', 'riya-arjun-27feb-3', 'riya-arjun-27feb-4'],
            })
          : answer(slug),
      ),
    );
    const user = userEvent.setup();
    renderSetup();
    await fillStepOne(user);
    await user.click(button('Continue'));

    expect(await screen.findByText('This address is already taken.')).toBeTruthy();
    expect(button('Continue').disabled).toBe(true);

    await user.click(button('riya-arjun-27feb-3'));

    expect(field('Wedding website link').value).toBe('riya-arjun-27feb-3');
    expect(await screen.findByText('This address is available.')).toBeTruthy();
    expect(checkSlugMock).toHaveBeenLastCalledWith('riya-arjun-27feb-3', expect.anything());
    expect(button('Continue').disabled).toBe(false);
  });
});

describe('Setup, step 3', () => {
  it('starts on Traditional Indian and Create sends the right body', async () => {
    createMock.mockImplementation(() => new Promise(() => undefined));
    const user = userEvent.setup();
    renderSetup();
    await goToStepThree(user);

    const radios = screen.getAllByRole('radio');
    expect(radios.map((r) => r.getAttribute('aria-checked'))).toEqual(['false', 'true', 'false']);
    expect(within(radios[1]!).getByText('Traditional Indian')).toBeTruthy();

    await user.type(field('Welcome message for guests'), 'Welcome!');
    expect(screen.getByText('8 / 500')).toBeTruthy();
    await user.click(button('Create my wedding'));

    expect(createMock).toHaveBeenCalledTimes(1);
    expect(createMock.mock.calls[0]?.[0]).toEqual({
      brideName: 'Riya',
      groomName: 'Arjun',
      date: '2027-02-27',
      city: 'Patna',
      slug: 'riya-arjun-27feb',
      theme: 'traditional',
      replyToEmail: 'riya@example.com',
      welcomeMessage: 'Welcome!',
    });
  });

  it('saving disables everything and a second click sends nothing', async () => {
    createMock.mockImplementation(() => new Promise(() => undefined));
    const user = userEvent.setup();
    renderSetup();
    await goToStepThree(user);

    await user.click(button('Create my wedding'));

    const saving = await screen.findByRole('button', { name: 'Creating your wedding...' });
    expect((saving as HTMLButtonElement).disabled).toBe(true);
    expect(button('Back').disabled).toBe(true);
    for (const radio of screen.getAllByRole('radio')) {
      expect((radio as HTMLButtonElement).disabled).toBe(true);
    }
    expect((field('Welcome message for guests') as unknown as HTMLTextAreaElement).readOnly).toBe(
      true,
    );
    await user.click(saving);
    expect(createMock).toHaveBeenCalledTimes(1);
  });

  it('a server error shows the red banner and keeps every value', async () => {
    createMock.mockRejectedValue(
      new ApiError(500, { code: 'SERVER_ERROR', message: 'Something went wrong.' }),
    );
    const user = userEvent.setup();
    renderSetup();
    await goToStepThree(user);
    await user.type(field('Welcome message for guests'), 'Hello');

    await user.click(button('Create my wedding'));

    expect(
      await screen.findByText('Something went wrong on our side. Please try again.'),
    ).toBeTruthy();
    expect((field('Welcome message for guests') as unknown as HTMLTextAreaElement).value).toBe(
      'Hello',
    );
    await user.click(button('Back'));
    await user.click(button('Back'));
    expect(field("Bride's name").value).toBe('Riya');
    expect(field('City').value).toBe('Patna');
  });

  it('SLUG_TAKEN from Create goes back to step 2 with the suggestions', async () => {
    createMock.mockRejectedValue(
      new ApiError(409, {
        code: 'SLUG_TAKEN',
        message: 'Taken.',
        details: { suggestions: ['riya-arjun-27feb-2', 'riya-arjun-27feb-3'] },
      }),
    );
    const user = userEvent.setup();
    renderSetup();
    await goToStepThree(user);

    await user.click(button('Create my wedding'));

    expect(await screen.findByRole('heading', { name: 'Your website address' })).toBeTruthy();
    expect(screen.getByText('This address is already taken.')).toBeTruthy();
    expect(button('riya-arjun-27feb-2')).toBeTruthy();
    expect(button('Continue').disabled).toBe(true);
  });
});

describe('Setup, success', () => {
  it('opens /app/setup/done without showing /app first, then Go to your dashboard opens /app', async () => {
    createMock.mockImplementation(() => {
      // From now on the server knows about the wedding.
      getMeMock.mockResolvedValue(withWedding);
      return Promise.resolve(wedding);
    });
    const user = userEvent.setup();
    const { router, visited } = renderSetup();
    await goToStepThree(user);

    await user.click(button('Create my wedding'));

    expect(await screen.findByRole('heading', { name: 'Your wedding is ready' })).toBeTruthy();
    expect(screen.getByText('27 February 2027 · Patna', { exact: false })).toBeTruthy();
    expect(screen.getByText('localhost:5173/riya-arjun-27feb')).toBeTruthy();
    expect(router.state.location.pathname).toBe('/app/setup/done');
    expect(visited).not.toContain('/app');

    await user.click(screen.getByRole('link', { name: 'Go to your dashboard' }));

    await waitFor(() => expect(router.state.location.pathname).toBe('/app'));
  });
});
