// The login guards with the real route list (plan auth.md section 8). "Who is logged in" is a fake.
import type { Me } from '@mmm/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getMe, login, signup } from '@/features/auth/api';
import { getDashboard } from '@/features/dashboard/api';
import { routes } from '../router';

vi.mock('@/features/auth/api', () => ({
  getMe: vi.fn(),
  login: vi.fn(),
  signup: vi.fn(),
  logout: vi.fn(),
}));
// The dashboard page is loaded on /app. Its data is not what these tests are about, so it never arrives.
vi.mock('@/features/dashboard/api', () => ({ getDashboard: vi.fn() }));
vi.mock('@/features/wedding/api', () => ({
  getWedding: () => new Promise(() => undefined),
  checkSlug: vi.fn(),
  createWedding: vi.fn(),
}));
const getMeMock = vi.mocked(getMe);
const loginMock = vi.mocked(login);
const signupMock = vi.mocked(signup);

const riya: Me = {
  user: { id: 'u1', name: 'Riya Sharma', email: 'riya@example.com', emailVerified: false },
};

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return router;
}

beforeEach(() => {
  vi.mocked(getDashboard).mockImplementation(() => new Promise(() => undefined));
  getMeMock.mockReset();
  loginMock.mockReset();
  signupMock.mockReset();
});

describe('login guards', () => {
  it('logged out on /app/events goes to Log in with next', async () => {
    getMeMock.mockResolvedValue(null);
    const router = renderAt('/app/events');

    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeTruthy();
    expect(router.state.location.pathname).toBe('/app/login');
    expect(router.state.location.search).toBe('?next=/app/events');
    // Never logged in, so no "session ended" note.
    expect(screen.queryByText('Your session has ended. Please log in again.')).toBeNull();
  });

  it('logged in without a wedding on /app goes to /app/setup', async () => {
    getMeMock.mockResolvedValue(riya);
    const router = renderAt('/app');

    expect(await screen.findByRole('heading', { name: 'Your wedding' })).toBeTruthy();
    expect(router.state.location.pathname).toBe('/app/setup');
  });

  it('logged in on /app/login goes to /app/setup', async () => {
    getMeMock.mockResolvedValue(riya);
    const router = renderAt('/app/login');

    await waitFor(() => expect(router.state.location.pathname).toBe('/app/setup'));
  });
});

describe('app shell', () => {
  const withWedding: Me = {
    ...riya,
    wedding: { id: 'w1', slug: 'riya-aman', role: 'owner', brideName: 'Riya', groomName: 'Aman' },
  };

  afterEach(() => {
    vi.unstubAllEnvs();
    sessionStorage.clear();
  });

  it('a user with a wedding sees the shell on /app', async () => {
    getMeMock.mockResolvedValue(withWedding);
    const router = renderAt('/app');

    expect(await screen.findByRole('navigation', { name: 'Main menu' })).toBeTruthy();
    expect(screen.getByRole('complementary', { name: 'Sidebar' })).toBeTruthy();
    expect(screen.getByText('Riya Sharma')).toBeTruthy();
    expect(router.state.location.pathname).toBe('/app');
    // No badge for a real wedding.
    expect(screen.queryByText('Dev data')).toBeNull();
  });

  it('the development switch is ignored when DEV is false', async () => {
    vi.stubEnv('DEV', false);
    sessionStorage.setItem('mmm.devWedding', 'on');
    getMeMock.mockResolvedValue(riya);
    const router = renderAt('/app');

    expect(await screen.findByRole('heading', { name: 'Your wedding' })).toBeTruthy();
    expect(router.state.location.pathname).toBe('/app/setup');
    expect(screen.queryByRole('navigation', { name: 'Main menu' })).toBeNull();
  });

  it('the development switch opens the shell when DEV is true', async () => {
    vi.stubEnv('DEV', true);
    sessionStorage.setItem('mmm.devWedding', 'on');
    getMeMock.mockResolvedValue(riya);
    const router = renderAt('/app');

    expect(await screen.findByRole('navigation', { name: 'Main menu' })).toBeTruthy();
    expect(router.state.location.pathname).toBe('/app');
    expect(screen.getByText('Dev data')).toBeTruthy();
    expect(screen.getByText('Owner')).toBeTruthy();
  });
});

// After log in or sign up, only the guard moves the user, so there is one move to the right page.
describe('after log in or sign up', () => {
  const withWedding: Me = {
    ...riya,
    wedding: { id: 'w1', slug: 'riya-aman', role: 'owner', brideName: 'Riya', groomName: 'Aman' },
  };

  async function logIn() {
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText('Email'), 'riya@example.com');
    await user.type(screen.getByLabelText('Password'), 'password1234');
    await user.click(screen.getByRole('button', { name: /^Log/ }));
  }

  it('log in without a wedding goes to /app/setup, even with next', async () => {
    getMeMock.mockResolvedValue(null);
    loginMock.mockResolvedValue(riya);
    const router = renderAt('/app/login?next=/app/events');
    const seen: string[] = [];
    router.subscribe((state) => seen.push(state.location.pathname));

    await logIn();

    await waitFor(() => expect(router.state.location.pathname).toBe('/app/setup'));
    expect(seen).not.toContain('/app/events');
  });

  it('log in with a wedding goes to next', async () => {
    getMeMock.mockResolvedValue(null);
    loginMock.mockResolvedValue(withWedding);
    const router = renderAt('/app/login?next=/app/events');

    await logIn();

    await waitFor(() => expect(router.state.location.pathname).toBe('/app/events'));
  });

  it('sign up goes to /app/setup', async () => {
    getMeMock.mockResolvedValue(null);
    signupMock.mockResolvedValue(riya);
    const router = renderAt('/app/signup');
    const user = userEvent.setup();

    await user.type(await screen.findByLabelText('Your name'), 'Riya Sharma');
    await user.type(screen.getByLabelText('Email'), 'riya@example.com');
    await user.type(screen.getByLabelText('Password'), 'secret123x');
    await user.click(screen.getByRole('button', { name: /^Creat/ }));

    await waitFor(() => expect(router.state.location.pathname).toBe('/app/setup'));
  });
});
