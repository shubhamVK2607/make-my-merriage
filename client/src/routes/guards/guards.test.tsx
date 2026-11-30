// The login guards with the real route list (plan auth.md section 8). "Who is logged in" is a fake.
import type { Me } from '@mmm/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getMe } from '@/features/auth/api';
import { routes } from '../router';

vi.mock('@/features/auth/api', () => ({
  getMe: vi.fn(),
  login: vi.fn(),
  signup: vi.fn(),
  logout: vi.fn(),
}));
const getMeMock = vi.mocked(getMe);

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
  getMeMock.mockReset();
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

    expect(await screen.findByText('Logged in as riya@example.com')).toBeTruthy();
    expect(router.state.location.pathname).toBe('/app/setup');
  });

  it('logged in on /app/login goes to /app/setup', async () => {
    getMeMock.mockResolvedValue(riya);
    const router = renderAt('/app/login');

    await waitFor(() => expect(router.state.location.pathname).toBe('/app/setup'));
  });
});
