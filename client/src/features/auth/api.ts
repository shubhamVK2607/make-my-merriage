// Calls to /api/auth (API document section 5).
import type { LoginInput, Me, SignupInput } from '@mmm/shared';
import { ApiError, apiFetch } from '@/lib/apiFetch';

/** Who is logged in, or `null` when nobody is (a 401 here is an answer, not an error). */
export async function getMe(): Promise<Me | null> {
  try {
    return await apiFetch<Me>('/api/auth/me');
  } catch (err) {
    if (err instanceof ApiError && err.code === 'NOT_LOGGED_IN') return null;
    throw err;
  }
}

export function signup(input: SignupInput): Promise<Me> {
  return apiFetch<Me>('/api/auth/signup', { method: 'POST', body: input });
}

export function login(input: LoginInput): Promise<Me> {
  return apiFetch<Me>('/api/auth/login', { method: 'POST', body: input });
}

/** Ends this device's session. Already logged out (401) counts as done (plan auth.md 2.3). */
export async function logout(): Promise<void> {
  try {
    await apiFetch<void>('/api/auth/logout', { method: 'POST' });
  } catch (err) {
    if (err instanceof ApiError && err.code === 'NOT_LOGGED_IN') return;
    throw err;
  }
}
