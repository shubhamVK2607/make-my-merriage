// The logged-in user's wedding, or `undefined` when they have none. This is the one place that also knows
// about the development-only fake wedding (lib/devWedding.ts), so screens never read `me.wedding` directly.
import { getDevWedding, type MeWedding } from '@/lib/devWedding';
import { useMe } from './useMe';

export function useWedding(): MeWedding | undefined {
  const { data: me } = useMe();
  if (!me) return undefined;
  return me.wedding ?? getDevWedding();
}
