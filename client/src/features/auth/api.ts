// Calls to /api/auth (API document section 5). Sign up and log out are added with their screens.
import type { LoginInput, Me } from '@mmm/shared';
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

export function login(input: LoginInput): Promise<Me> {
  return apiFetch<Me>('/api/auth/login', { method: 'POST', body: input });
}
