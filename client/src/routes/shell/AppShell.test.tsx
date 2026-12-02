// The app shell: the sidebar links, the current page mark, the user row and Log out.
import type { Me } from '@mmm/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getMe, logout } from '@/features/auth/api';
import { AppShell } from './AppShell';

vi.mock('@/features/auth/api', () => ({ getMe: vi.fn(), logout: vi.fn() }));
const getMeMock = vi.mocked(getMe);
const logoutMock = vi.mocked(logout);

const owner: Me = {
  user: { id: 'u1', name: 'Riya Sharma', email: 'riya@example.com', emailVerified: false },
  wedding: { id: 'w1', slug: 'riya-arjun', role: 'owner', brideName: 'Riya', groomName: 'Arjun' },
};

function renderShell(path: string) {
  const router = createMemoryRouter(
    [
      {
        element: <AppShell />,
        children: [{ path: '/app/*', element: <p>The page</p> }],
      },
      { path: '/app/login', element: <p>Log in screen</p> },
    ],
    { initialEntries: [path] },
  );
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return router;
}

beforeEach(() => {
  getMeMock.mockReset().mockResolvedValue(owner);
  logoutMock.mockReset().mockResolvedValue(undefined);
});

describe('app shell', () => {
  it('capitalises the name and initials in the user row', async () => {
    getMeMock.mockResolvedValue({ ...owner, user: { ...owner.user, name: 'riya sharma' } });
    renderShell('/app');
    expect(await screen.findByText('Riya Sharma')).toBeTruthy();
    expect(screen.getByText('RS')).toBeTruthy();
  });

  it('has the 12 links, each going to its page', async () => {
    renderShell('/app');
    await screen.findByText('Riya Sharma');

    const expected: Record<string, string> = {
      Dashboard: '/app',
      Events: '/app/events',
      Guests: '/app/guests',
      Invitations: '/app/invitations',
      Card: '/app/card',
      Tasks: '/app/tasks',
      Expenses: '/app/expenses',
      Vendors: '/app/vendors',
      'Live stream': '/app/live',
      Photos: '/app/photos',
      Organizers: '/app/organizers',
      Settings: '/app/settings',
    };
    expect(Object.keys(expected)).toHaveLength(12);
    for (const [name, path] of Object.entries(expected)) {
      expect(screen.getByRole('link', { name }).getAttribute('href')).toBe(path);
    }
  });

  it('marks Dashboard as current only on /app', async () => {
    renderShell('/app');
    await screen.findByText('Riya Sharma');
    expect(screen.getByRole('link', { name: 'Dashboard' }).getAttribute('aria-current')).toBe(
      'page',
    );
    expect(screen.getByRole('link', { name: 'Events' }).getAttribute('aria-current')).toBeNull();
  });

  it('does not mark Dashboard as current on /app/events', async () => {
    renderShell('/app/events');
    await screen.findByText('Riya Sharma');
    expect(screen.getByRole('link', { name: 'Dashboard' }).getAttribute('aria-current')).toBeNull();
    expect(screen.getByRole('link', { name: 'Events' }).getAttribute('aria-current')).toBe('page');
  });

  it('keeps Events current on an event page', async () => {
    renderShell('/app/events/123');
    await screen.findByText('Riya Sharma');
    expect(screen.getByRole('link', { name: 'Events' }).getAttribute('aria-current')).toBe('page');
  });

  it('names the sidebar for screen readers', async () => {
    renderShell('/app');
    await screen.findByText('Riya Sharma');
    expect(screen.getByRole('complementary', { name: 'Sidebar' })).toBeTruthy();
  });

  it('shows initials, name and role in the user row', async () => {
    renderShell('/app');

    expect(await screen.findByText('Riya Sharma')).toBeTruthy();
    expect(screen.getByText('RS')).toBeTruthy();
    expect(screen.getByText('Owner')).toBeTruthy();
  });

  it('shows "Organizer" for an organizer', async () => {
    getMeMock.mockResolvedValue({
      ...owner,
      wedding: { ...owner.wedding!, role: 'organizer' },
    });
    renderShell('/app');

    expect(await screen.findByText('Organizer')).toBeTruthy();
  });

  it('Log out calls the log out API and opens Log in', async () => {
    const router = renderShell('/app');
    const user = userEvent.setup();

    await user.click(await screen.findByRole('button', { name: 'Log out' }));

    await waitFor(() => expect(logoutMock).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(router.state.location.pathname).toBe('/app/login'));
  });
});
