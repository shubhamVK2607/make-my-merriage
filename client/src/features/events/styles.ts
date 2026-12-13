// Button looks shared by the events screens (Stitch "Events" and "Event detail" frames): 10 px corners and a
// visible 2 px burgundy outline on keyboard focus. Page buttons are 48 px tall, the schedule card's 40 px.
// A disabled button is faded; a button that is busy (spinner) is disabled too, but only slightly faded, so it
// still reads as "working".
export const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy';

const shape = `inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[10px] text-sm font-medium shadow-sm transition-colors enabled:cursor-pointer disabled:cursor-not-allowed ${focusRing}`;
const large = `${shape} h-12 px-5`;
const small = `${shape} h-10 px-4`;

const burgundy = 'bg-burgundy text-white enabled:hover:bg-burgundy-dark';
const white = 'border border-card-border bg-white text-ink enabled:hover:bg-stone';

/** Burgundy, white text ("Add event", "Save event"). */
export const primaryButton = `${large} ${burgundy} disabled:opacity-50`;

/** White with a light border ("Add Mithila events", "Cancel"). */
export const secondaryButton = `${large} ${white} disabled:opacity-50`;

/** The same buttons while they show a spinner. */
export const busyPrimaryButton = `${large} ${burgundy} opacity-75`;
export const busySecondaryButton = `${large} ${white} opacity-75`;

/** The schedule card's buttons ("Add item", "Save item", "Cancel"), 40 px tall. */
export const smallPrimaryButton = `${small} ${burgundy} disabled:opacity-50`;
export const smallBusyPrimaryButton = `${small} ${burgundy} opacity-75`;
export const smallSecondaryButton = `${small} ${white} disabled:opacity-50`;

const header = `inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border border-card-border bg-white px-4 text-sm font-medium shadow-sm transition-colors enabled:cursor-pointer disabled:cursor-not-allowed disabled:opacity-75 ${focusRing}`;

/** Edit and Duplicate in the event's header card: white, light border, burgundy text, 40 px tall. */
export const headerButton = `${header} text-burgundy enabled:hover:border-burgundy enabled:hover:bg-stone-frame`;

/** Delete in the event's header card: the same, with red text. */
export const headerDangerButton = `${header} text-error-dark enabled:hover:border-error-dark enabled:hover:bg-error-soft`;

/** A full-width link that looks like an outlined button ("Open in Google Maps"). */
export const outlineLinkButton = `flex h-11 w-full items-center justify-center gap-2 rounded-[10px] border border-burgundy bg-white px-4 text-sm font-medium text-burgundy transition-colors hover:bg-stone-frame ${focusRing}`;

/** A small square icon button ("Edit item", "Delete item"). Add the hover text colour. */
export const iconButton = `flex size-9 shrink-0 items-center justify-center rounded-lg text-ink-secondary transition-colors enabled:cursor-pointer enabled:hover:bg-stone disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`;
