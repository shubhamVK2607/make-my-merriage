// Development-only switch (plan dashboard.md section 4). Opening `/app?devWedding=on` in `npm run dev`
// remembers "on" for this browser tab, and `useWedding()` then answers with a fake wedding, so the planning
// app can be opened before the wedding feature exists. `?devWedding=off` turns it off again.
// In a production build Vite turns `import.meta.env.DEV` into `false`, so everything below the first line is removed.
import type { Me } from '@mmm/shared';

const STORAGE_KEY = 'mmm.devWedding';

export type MeWedding = NonNullable<Me['wedding']>;

/** The fake wedding while the switch is on in development, otherwise `undefined`. */
export function getDevWedding(): MeWedding | undefined {
  if (!import.meta.env.DEV) return undefined;

  const param = new URLSearchParams(window.location.search).get('devWedding');
  if (param === 'on') sessionStorage.setItem(STORAGE_KEY, 'on');
  if (param === 'off') sessionStorage.removeItem(STORAGE_KEY);
  if (sessionStorage.getItem(STORAGE_KEY) !== 'on') return undefined;

  return {
    id: 'dev-wedding',
    slug: 'riya-arjun-27feb',
    role: 'owner',
    brideName: 'Riya',
    groomName: 'Arjun',
  };
}

export function isDevWeddingOn(): boolean {
  return getDevWedding() !== undefined;
}
