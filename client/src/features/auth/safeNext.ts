// Checks the `next` address used after log in (plan auth.md 2.2), so a link cannot send people
// to another website. Only addresses inside the planning app are allowed.
import { LOGIN_PATH } from '@/features/landing/links';

export const AFTER_LOGIN_PATH = '/app';
/** Where a logged-in user with no wedding yet goes (always, after sign up). */
export const SETUP_PATH = '/app/setup';

export function safeNext(next: string | null | undefined): string {
  if (!next) return AFTER_LOGIN_PATH;
  // `//evil.example` and `/\evil.example` are read by browsers as another website.
  if (next.startsWith('//') || next.includes('\\')) return AFTER_LOGIN_PATH;
  if (next === '/app' || next.startsWith('/app/')) return next;
  return AFTER_LOGIN_PATH;
}

/** `/app/login?next=/app/events`: slashes stay readable, everything else is encoded. */
export function loginPathWithNext(path: string): string {
  return `${LOGIN_PATH}?next=${encodeURIComponent(path).replace(/%2F/gi, '/')}`;
}
