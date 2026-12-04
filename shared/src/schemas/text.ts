// Small building blocks shared by the module schemas (wedding, event ...). Error messages are translation keys.
// Two meanings of "empty" (API document 2.4):
// - in a create, empty text or `null` means "not set" (the field is left out): `optionalText`;
// - in a PATCH, empty text or `null` means "clear this field": `clearableText` keeps it as `null`.
import { z } from 'zod';
import { DATE_ONLY_PATTERN, WEDDING } from '../constants.js';

/** null, or text that is empty after trimming, becomes undefined. */
export const blankToUndefined = (value: unknown) =>
  value === null || (typeof value === 'string' && value.trim() === '') ? undefined : value;

/** Text that is empty after trimming becomes null. null and undefined stay as they are. */
export const blankToNull = (value: unknown) =>
  typeof value === 'string' && value.trim() === '' ? null : value;

/** Optional text in a create: trimmed, at most `max` characters, left out when empty or null. */
export function optionalText(max: number, tooLongKey: string) {
  return z.preprocess(
    blankToUndefined,
    z.string({ error: 'validation.textInvalid' }).trim().max(max, { error: tooLongKey }).optional(),
  );
}

/** Optional text in a PATCH: missing = unchanged, empty or null = clear (null), otherwise trimmed text. */
export function clearableText(max: number, tooLongKey: string) {
  return z.preprocess(
    blankToNull,
    z
      .string({ error: 'validation.textInvalid' })
      .trim()
      .max(max, { error: tooLongKey })
      .nullable()
      .optional(),
  );
}

/** Required text: trimmed, 1 to `max` characters. Any language (Unicode) is allowed. */
export function requiredText(max: number, requiredKey: string, tooLongKey: string) {
  return z
    .string({ error: requiredKey })
    .trim()
    .min(1, { error: requiredKey, abort: true })
    .max(max, { error: tooLongKey });
}

/** True when `YYYY-MM-DD` is a real calendar date (so `2027-02-30` is false). */
export function isRealDate(text: string): boolean {
  if (!DATE_ONLY_PATTERN.test(text)) return false;
  const [year, month, day] = text.split('-').map(Number) as [number, number, number];
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
}

/**
 * A required date: a real `YYYY-MM-DD` date in the years 2000 to 2099, to catch typing slips
 * (plan setup.md, answer 8). A past date is allowed.
 */
export function dateInYearsSchema(requiredKey: string) {
  return z
    .string({ error: requiredKey })
    .trim()
    .min(1, { error: requiredKey, abort: true })
    .refine(isRealDate, { error: 'validation.dateInvalid', abort: true })
    .refine(
      (date) => {
        const year = Number(date.slice(0, 4));
        return year >= WEDDING.firstYear && year <= WEDDING.lastYear;
      },
      // The text names only the years, so the wedding's key serves every date.
      { error: 'validation.weddingDateOutOfRange' },
    );
}
