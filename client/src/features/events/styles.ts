// Button looks shared by the events screens (Stitch "Events" frames): 48 px tall, 10 px corners, a visible
// 2 px burgundy outline on keyboard focus. A disabled button is faded; a button that is busy (spinner) is
// disabled too, but only slightly faded, so it still reads as "working".
export const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy';

const base = `inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] px-5 text-sm font-medium shadow-sm transition-colors enabled:cursor-pointer disabled:cursor-not-allowed ${focusRing}`;

const primary = `${base} bg-burgundy text-white enabled:hover:bg-burgundy-dark`;
const secondary = `${base} border border-card-border bg-white text-ink enabled:hover:bg-stone`;

/** Burgundy, white text ("Add event", "Save event"). */
export const primaryButton = `${primary} disabled:opacity-50`;

/** White with a light border ("Add Mithila events", "Cancel"). */
export const secondaryButton = `${secondary} disabled:opacity-50`;

/** The same buttons while they show a spinner. */
export const busyPrimaryButton = `${primary} opacity-75`;
export const busySecondaryButton = `${secondary} opacity-75`;
