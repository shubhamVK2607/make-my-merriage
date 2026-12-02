// Development-only choice of which dashboard to show (plan dashboard.md section 4). Opening
// `/app?dashState=empty` in `npm run dev` remembers "empty" for this browser tab. Without it you get "normal".
// In a production build Vite turns `import.meta.env.DEV` into `false`, so everything below the first line is removed.

export const DASH_STATES = [
  'normal',
  'empty',
  'weddingDay',
  'after',
  'overBudget',
  'loading',
  'error',
] as const;
export type DashState = (typeof DASH_STATES)[number];

const STORAGE_KEY = 'mmm.dashState';

function isDashState(value: string | null): value is DashState {
  return DASH_STATES.some((state) => state === value);
}

/** The state chosen in development, or `normal`. Always `normal` in a production build. */
export function getDevDashState(): DashState {
  if (!import.meta.env.DEV) return 'normal';

  const param = new URLSearchParams(window.location.search).get('dashState');
  if (isDashState(param)) sessionStorage.setItem(STORAGE_KEY, param);
  if (param === 'normal') sessionStorage.removeItem(STORAGE_KEY);

  const saved = sessionStorage.getItem(STORAGE_KEY);
  return isDashState(saved) ? saved : 'normal';
}
