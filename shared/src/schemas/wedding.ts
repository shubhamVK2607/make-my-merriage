// Zod schemas for wedding setup (API document section 6, plan setup.md section 3), used by the form and the server.
// Error messages are translation keys (`validation.*`). Unknown fields are removed (Zod objects strip them).
// Empty optional text, or null, counts as "not set" (API document 2.4, database document 2).
import { z } from 'zod';
import { SLUG_MAX_LENGTH, SLUG_MIN_LENGTH, SLUG_PATTERN, THEMES, WEDDING } from '../constants.js';
import { emailSchema } from './auth.js';

/** null, or text that is empty after trimming, becomes undefined. */
const blankToUndefined = (value: unknown) =>
  value === null || (typeof value === 'string' && value.trim() === '') ? undefined : value;

/** Optional text: trimmed, at most `max` characters, left out when empty. */
function optionalText(max: number, tooLongKey: string) {
  return z.preprocess(
    blankToUndefined,
    z.string({ error: 'validation.textInvalid' }).trim().max(max, { error: tooLongKey }).optional(),
  );
}

/** Required text: trimmed, 1 to `max` characters. Any language (Unicode) is allowed. */
function requiredText(max: number, requiredKey: string, tooLongKey: string) {
  return z
    .string({ error: requiredKey })
    .trim()
    .min(1, { error: requiredKey, abort: true })
    .max(max, { error: tooLongKey });
}

/** True when `YYYY-MM-DD` is a real calendar date (so `2027-02-30` is false). */
export function isRealDate(text: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return false;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
}

/** A date with no time, `YYYY-MM-DD`, that really exists. */
export const dateOnlySchema = z
  .string({ error: 'validation.dateInvalid' })
  .trim()
  .refine(isRealDate, { error: 'validation.dateInvalid' });

/** The main wedding day: a real date between the years 2000 and 2099. A past date is allowed. */
export const weddingDateSchema = z
  .string({ error: 'validation.weddingDateRequired' })
  .trim()
  .min(1, { error: 'validation.weddingDateRequired', abort: true })
  .refine(isRealDate, { error: 'validation.dateInvalid', abort: true })
  .refine(
    (date) => {
      const year = Number(date.slice(0, 4));
      return year >= WEDDING.firstYear && year <= WEDDING.lastYear;
    },
    { error: 'validation.weddingDateOutOfRange' },
  );

/**
 * A website address: trimmed, lowercased, 3 to 40 lowercase letters, digits and inner hyphens.
 * A reserved word passes here; the service refuses it with SLUG_RESERVED (API document 3.2).
 */
export const slugSchema = z
  .string({ error: 'validation.slugInvalid' })
  .trim()
  .toLowerCase()
  .min(SLUG_MIN_LENGTH, { error: 'validation.slugInvalid', abort: true })
  .max(SLUG_MAX_LENGTH, { error: 'validation.slugInvalid', abort: true })
  .regex(SLUG_PATTERN, { error: 'validation.slugInvalid' });

/** POST /api/wedding. */
export const createWeddingSchema = z.object({
  brideName: requiredText(
    WEDDING.nameMaxLength,
    'validation.brideNameRequired',
    'validation.weddingNameTooLong',
  ),
  groomName: requiredText(
    WEDDING.nameMaxLength,
    'validation.groomNameRequired',
    'validation.weddingNameTooLong',
  ),
  date: weddingDateSchema,
  city: requiredText(WEDDING.cityMaxLength, 'validation.cityRequired', 'validation.cityTooLong'),
  theme: z.preprocess(
    blankToUndefined,
    z.enum(THEMES, { error: 'validation.themeInvalid' }).optional(),
  ),
  slug: z.preprocess(blankToUndefined, slugSchema.optional()),
  welcomeMessage: optionalText(WEDDING.welcomeMessageMaxLength, 'validation.welcomeMessageTooLong'),
  story: optionalText(WEDDING.storyMaxLength, 'validation.storyTooLong'),
  tagline: optionalText(WEDDING.taglineMaxLength, 'validation.taglineTooLong'),
  replyToEmail: z.preprocess(blankToUndefined, emailSchema.optional()),
});

/**
 * GET /api/wedding/slug-check?slug=. Any text is accepted here (trimmed and lowercased); the service
 * answers `invalid` for a value that cannot be an address, without looking anything up.
 */
export const slugCheckQuerySchema = z.object({
  slug: z.string({ error: 'validation.slugInvalid' }).trim().toLowerCase(),
});
