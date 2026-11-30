// Every page address (architecture document 13.1, plus the routes added in docs/decisions.md).
// Each one shows a placeholder until its real screen is built.
import type { ReactNode } from 'react';
import { createBrowserRouter } from 'react-router';
import { AuthPage } from '@/features/auth/AuthPage';
import { LandingPage } from '@/features/landing/LandingPage';
import { PlaceholderPage } from './PlaceholderPage';

// Pages that are already built. Every other path shows the placeholder.
// Sign up shares the Log in screen; its form comes in the next step (it shows a note until then).
const builtPages: Record<string, ReactNode> = {
  '/': <LandingPage />,
  '/app/login': <AuthPage mode="login" />,
  '/app/signup': <AuthPage mode="signup" />,
};

const pages: { path: string; nameKey: string }[] = [
  // Public
  { path: '/', nameKey: 'pages.landing' },
  { path: '/app/login', nameKey: 'pages.login' },
  { path: '/app/signup', nameKey: 'pages.signup' },
  { path: '/app/forgot', nameKey: 'pages.forgot' },
  { path: '/app/reset/:token', nameKey: 'pages.reset' },
  { path: '/app/verify-email/:token', nameKey: 'pages.verifyEmail' },
  { path: '/app/invite/:token', nameKey: 'pages.acceptInvite' },

  // Planning app (owners and organizers)
  { path: '/app/setup', nameKey: 'pages.setup' },
  { path: '/app', nameKey: 'pages.dashboard' },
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

  // Guests (no login). Path mode puts the wedding slug in front; subdomain mode does not.
  { path: '/g/:token', nameKey: 'pages.guestPage' },
  { path: '/:slug/g/:token', nameKey: 'pages.guestPage' },
  { path: '/p/:photoToken', nameKey: 'pages.photoPage' },
  { path: '/:slug/p/:photoToken', nameKey: 'pages.photoPage' },
  { path: '/:slug', nameKey: 'pages.invitationOnly' },

  { path: '*', nameKey: 'pages.notFound' },
];

export const router = createBrowserRouter(
  pages.map(({ path, nameKey }) => ({
    path,
    element: builtPages[path] ?? <PlaceholderPage nameKey={nameKey} />,
  })),
);
