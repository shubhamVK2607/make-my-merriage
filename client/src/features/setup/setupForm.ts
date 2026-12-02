// The one setup form shared by the three steps (plan setup.md 2.3 to 2.5, answer 6: kept in page memory).
// The website address and the theme are kept next to it in the page, because they are not typed fields.
import { SLUG_MAX_LENGTH, SLUG_MIN_LENGTH, WEDDING, type CreateWeddingInput } from '@mmm/shared';
import type { SetupStep } from './setupSteps';

export interface SetupValues {
  brideName: string;
  groomName: string;
  date: string;
  city: string;
  replyToEmail: string;
  welcomeMessage: string;
}

export type SetupField = keyof SetupValues;

export const STEP_FIELDS = {
  1: ['brideName', 'groomName', 'date', 'city'],
  2: ['replyToEmail'],
  3: ['welcomeMessage'],
} as const satisfies Record<SetupStep, readonly SetupField[]>;

/** The step that holds a field of the create request, for server errors. */
export function stepOfField(field: keyof CreateWeddingInput | string): SetupStep | undefined {
  if (['brideName', 'groomName', 'date', 'city'].includes(field)) return 1;
  if (['slug', 'replyToEmail'].includes(field)) return 2;
  if (['theme', 'welcomeMessage'].includes(field)) return 3;
  return undefined;
}

/** The numbers some validation messages mention, so they always match `shared/src/constants.ts`. */
export const VALIDATION_VALUES = {
  nameMax: WEDDING.nameMaxLength,
  cityMax: WEDDING.cityMaxLength,
  welcomeMax: WEDDING.welcomeMessageMaxLength,
  storyMax: WEDDING.storyMaxLength,
  taglineMax: WEDDING.taglineMaxLength,
  firstYear: WEDDING.firstYear,
  lastYear: WEDDING.lastYear,
  slugMin: SLUG_MIN_LENGTH,
  slugMax: SLUG_MAX_LENGTH,
};

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy';

export const primaryButton = `inline-flex h-12 items-center justify-center gap-2 rounded-[10px] bg-burgundy px-7 text-base font-medium text-white shadow-sm transition-colors enabled:cursor-pointer enabled:hover:bg-burgundy-dark disabled:cursor-not-allowed ${focusRing}`;

export const backButton = `inline-flex items-center gap-1 rounded px-1 py-2 text-sm font-medium text-ink-secondary transition-colors enabled:cursor-pointer enabled:hover:text-ink disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`;
