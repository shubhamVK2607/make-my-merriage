// Service layer of the weddings module (wedding setup and settings, publish, theme, dashboard numbers, preview as guest):
// holds the business rules and decides what to save.
import type { Me } from '@mmm/shared';

/**
 * The wedding this user belongs to, in the shape `GET /api/auth/me` sends, or undefined.
 *
 * Plug-in point for the wedding feature: there are no weddings yet, so this always returns
 * undefined and every user is sent to /app/setup. When the wedding feature is built, it fills this
 * in (find the membership for userId, then the wedding). The auth code and the client guards
 * already react to the answer, so nothing else changes.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- used once the wedding feature exists
export async function findWeddingForUser(userId: string): Promise<Me['wedding']> {
  return undefined;
}
