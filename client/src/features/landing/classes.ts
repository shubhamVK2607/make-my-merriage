// Class names repeated across the landing page sections, kept in one place so they stay in sync.

/** Centres a section's content and gives it side padding (matches the Stitch layout). */
export const inner = 'mx-auto w-full max-w-[1440px] px-6 tablet:px-12';

/** Vertical space and background shared by the light sections. */
export const section = 'w-full bg-stone py-16';

/** Section titles (Inter semibold, as in the design). */
export const sectionTitle = 'text-3xl font-semibold tracking-tight text-ink';

/** Hover lift for cards. Off when the visitor prefers reduced motion. */
export const lift =
  'transition-shadow hover:shadow-md motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:-translate-y-1';

/** The dark burgundy gradient used by the hero and the final band. */
export const darkGradient = 'bg-linear-to-br from-ink via-hero-mid to-burgundy-dark text-white';

/** Small rounded label with a teal tint, such as "Active" or "75% done". */
export const tealPill = 'rounded-full bg-teal-light px-2 py-0.5 font-semibold text-teal';
