// Every page address (architecture document 13.1, plus the routes added in docs/decisions.md), wrapped
// in the login guards from plan auth.md 2.2. Pages that are not built yet show a placeholder.
import { createBrowserRouter, type RouteObject } from 'react-router';
import { AuthPage } from '@/features/auth/AuthPage';
import { LandingPage } from '@/features/landing/LandingPage';
import { RedirectIfLoggedIn } from './guards/RedirectIfLoggedIn';
import { RequireAuth } from './guards/RequireAuth';
import { RequireNoWedding, RequireWedding } from './guards/RequireWedding';
import { PlaceholderPage } from './PlaceholderPage';
import { AppShell } from './shell/AppShell';

type Page = { path: string; nameKey: string };
type PlaceholderOptions = { account?: boolean; embedded?: boolean };

const placeholders = (pages: Page[], options: PlaceholderOptions = {}): RouteObject[] =>
  pages.map(({ path, nameKey }) => ({
    path,
    element: <PlaceholderPage nameKey={nameKey} {...options} />,
  }));

// Open to everyone, no guard.
const publicPages: Page[] = [
  { path: '/app/forgot', nameKey: 'pages.forgot' },
  { path: '/app/reset/:token', nameKey: 'pages.reset' },
  { path: '/app/verify-email/:token', nameKey: 'pages.verifyEmail' },
  { path: '/app/invite/:token', nameKey: 'pages.acceptInvite' },
];

// Planning app pages: logged in and with a wedding, shown inside the app shell (sidebar and page frame).
const memberPages: Page[] = [
  { path: '/app/events', nameKey: 'pages.events' },
  { path: '/app/events/:id', nameKey: 'pages.eventDetail' },
  { path: '/app/guests', nameKey: 'pages.guests' },
  { path: '/app/guests/grid', nameKey: 'pages.guestGrid' },
  { path: '/app/guests/:id', nameKey: 'pages.familyDetail' },
  { path: '/app/invitations', nameKey: 'pages.invitations' },
  { path: '/app/card', nameKey: 'pages.card' },
  { path: '/app/tasks', nameKey: 'pages.tasks' },
  { path: '/app/expenses', nameKey: 'pages.expenses' },
  { path: '/app/vendors', nameKey: 'pages.vendors' },
  { path: '/app/live', nameKey: 'pages.live' },
  { path: '/app/photos', nameKey: 'pages.photos' },
  { path: '/app/organizers', nameKey: 'pages.organizers' },
  { path: '/app/settings', nameKey: 'pages.settings' },
  { path: '/app/account', nameKey: 'pages.account' },
];

// Guests (no login, never ask who is logged in). Path mode puts the wedding slug in front;
// subdomain mode does not.
const guestPages: Page[] = [
  { path: '/g/:token', nameKey: 'pages.guestPage' },
  { path: '/:slug/g/:token', nameKey: 'pages.guestPage' },
  { path: '/p/:photoToken', nameKey: 'pages.photoPage' },
  { path: '/:slug/p/:photoToken', nameKey: 'pages.photoPage' },
  { path: '/:slug', nameKey: 'pages.invitationOnly' },
];

export const routes: RouteObject[] = [
  { path: '/', element: <LandingPage /> },

  // Logged out only.
  {
    element: <RedirectIfLoggedIn />,
    children: [
      { path: '/app/login', element: <AuthPage mode="login" /> },
      { path: '/app/signup', element: <AuthPage mode="signup" /> },
    ],
  },

  ...placeholders(publicPages),

  // Logged in only.
  {
    element: <RequireAuth />,
    children: [
      {
        element: <RequireNoWedding />,
        // No shell here: a user with no wedding has no planning app yet.
        children: placeholders([{ path: '/app/setup', nameKey: 'pages.setup' }], { account: true }),
      },
      {
        element: <RequireWedding />,
        children: [
          {
            element: <AppShell />,
            children: [
              // The Dashboard is only loaded when opened (architecture 13.1).
              {
                path: '/app',
                lazy: async () => {
                  const { DashboardPage } = await import('@/features/dashboard/DashboardPage');
                  return { Component: DashboardPage };
                },
              },
              ...placeholders(memberPages, { embedded: true }),
            ],
          },
        ],
      },
    ],
  },

  ...placeholders(guestPages),
  { path: '*', element: <PlaceholderPage nameKey="pages.notFound" /> },
];

export const router = createBrowserRouter(routes);
