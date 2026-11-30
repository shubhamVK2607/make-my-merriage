// Checks the `next` address used after log in (plan auth.md 2.2), so a link cannot send people
// to another website. Only addresses inside the planning app are allowed.

export const AFTER_LOGIN_PATH = '/app';

export function safeNext(next: string | null | undefined): string {
  if (!next) return AFTER_LOGIN_PATH;
  // `//evil.example` and `/\evil.example` are read by browsers as another website.
  if (next.startsWith('//') || next.includes('\\')) return AFTER_LOGIN_PATH;
  if (next === '/app' || next.startsWith('/app/')) return next;
  return AFTER_LOGIN_PATH;
}
