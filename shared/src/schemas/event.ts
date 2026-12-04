// Zod schemas for events and schedules (API document section 8, plan events.md section 3), used by the forms and
// the server. Error messages are translation keys (`validation.*`). Unknown fields are removed (Zod objects strip
// them), so `needsDetails`, `templateKey`, `counts` or `weddingId` in a body are never saved.
// Create: empty optional text or null means "not set". PATCH: empty optional text or null means "clear".
import { z } from 'zod';
import { EVENT, LIMITS, TIME_PATTERN } from '../constants.js';
import {
  blankToNull,
  blankToUndefined,
  clearableText,
  dateInYearsSchema,
  optionalText,
  requiredText,
} from './text.js';

/** A 24-hour time `HH:mm` that must be there. */
function requiredTime(requiredKey: string) {
  return z
    .string({ error: requiredKey })
    .trim()
    .min(1, { error: requiredKey, abort: true })
    .regex(TIME_PATTERN, { error: 'validation.timeInvalid' });
}

/** A 24-hour time `HH:mm` (an optional one, before the "empty" rules are applied). */
export const timeSchema = z
  .string({ error: 'validation.timeInvalid' })
  .trim()
  .regex(TIME_PATTERN, { error: 'validation.timeInvalid' });

/**
 * True for a full web address: `http://` or `https://`, then a host with a dot (so Google Maps short links such as
 * `https://maps.app.goo.gl/x` pass, and `maps.google/patna` does not).
 */
export function isWebAddress(text: string): boolean {
  // A pattern, not `new URL()`: shared code has no browser or Node types. Host = up to the first `:`, `/`, `?` or `#`.
  const match = /^https?:\/\/([^\s:/?#]+)(?::\d{1,5})?(?:[/?#]\S*)?$/i.exec(text);
  const host = match?.[1];
  if (!host) return false;
  return host.split('.').length > 1 && host.split('.').every((part) => part.length > 0);
}

export const mapLinkSchema = z
  .string({ error: 'validation.mapLinkInvalid' })
  .trim()
  .max(EVENT.mapLinkMaxLength, { error: 'validation.mapLinkInvalid', abort: true })
  .refine(isWebAddress, { error: 'validation.mapLinkInvalid' });

/** One schedule item (database document 4.7). */
export const scheduleItemSchema = z.object({
  time: requiredTime('validation.scheduleTimeRequired'),
  title: requiredText(
    EVENT.scheduleTitleMaxLength,
    'validation.scheduleTitleRequired',
    'validation.scheduleTitleTooLong',
  ),
  note: optionalText(EVENT.scheduleNoteMaxLength, 'validation.scheduleNoteTooLong'),
});

const scheduleListSchema = z
  .array(scheduleItemSchema, { error: 'validation.scheduleInvalid' })
  .max(LIMITS.scheduleItemsPerEvent, { error: 'validation.scheduleTooMany' });

/** True when the start and end time fields themselves had no problem, so comparing them makes sense. */
function timesAreValid(issues: readonly { path?: readonly PropertyKey[] }[]): boolean {
  return !issues.some((issue) => issue.path?.[0] === 'startTime' || issue.path?.[0] === 'endTime');
}

/** The end must be after the start on the same day (plan events.md, answer 3). */
const endAfterStart = {
  path: ['endTime'],
  error: 'validation.endTimeBeforeStart',
  // Runs even when other fields (name, date ...) have problems, so the form shows every message at once.
  when: (payload: { issues: readonly { path?: readonly PropertyKey[] }[] }) =>
    timesAreValid(payload.issues),
};

function endIsAfterStart(value: { startTime?: string | null; endTime?: string | null }): boolean {
  // `HH:mm` text compares in time order.
  return !value.startTime || !value.endTime || value.endTime > value.startTime;
}

/** POST /api/events. */
export const createEventSchema = z
  .object({
    name: requiredText(
      EVENT.nameMaxLength,
      'validation.eventNameRequired',
      'validation.eventNameTooLong',
    ),
    date: dateInYearsSchema('validation.eventDateRequired'),
    startTime: requiredTime('validation.startTimeRequired'),
    endTime: z.preprocess(blankToUndefined, timeSchema.optional()),
    venueName: optionalText(EVENT.venueNameMaxLength, 'validation.venueNameTooLong'),
    address: optionalText(EVENT.addressMaxLength, 'validation.addressTooLong'),
    mapLink: z.preprocess(blankToUndefined, mapLinkSchema.optional()),
    description: optionalText(EVENT.descriptionMaxLength, 'validation.descriptionTooLong'),
    dressCode: optionalText(EVENT.dressCodeMaxLength, 'validation.dressCodeTooLong'),
    schedule: scheduleListSchema.optional(),
  })
  .refine(endIsAfterStart, endAfterStart);

/**
 * PATCH /api/events/:id. Every field is optional; a field left out is unchanged. Optional fields accept null (or
 * empty text), which clears them. Required fields cannot be null. When only one of the two times is sent, the
 * service compares it with the stored one.
 */
export const updateEventSchema = z
  .object({
    name: requiredText(
      EVENT.nameMaxLength,
      'validation.eventNameRequired',
      'validation.eventNameTooLong',
    ).optional(),
    date: dateInYearsSchema('validation.eventDateRequired').optional(),
    startTime: requiredTime('validation.startTimeRequired').optional(),
    endTime: z.preprocess(blankToNull, timeSchema.nullable().optional()),
    venueName: clearableText(EVENT.venueNameMaxLength, 'validation.venueNameTooLong'),
    address: clearableText(EVENT.addressMaxLength, 'validation.addressTooLong'),
    mapLink: z.preprocess(blankToNull, mapLinkSchema.nullable().optional()),
    description: clearableText(EVENT.descriptionMaxLength, 'validation.descriptionTooLong'),
    dressCode: clearableText(EVENT.dressCodeMaxLength, 'validation.dressCodeTooLong'),
    schedule: scheduleListSchema.optional(),
  })
  .refine(endIsAfterStart, endAfterStart);

/** PUT /api/events/:id/schedule: the whole list, 0 to 30 items. */
export const putScheduleSchema = z.object({
  items: scheduleListSchema,
});

/** A record id in the path: 24 hexadecimal characters. Anything else is a malformed path (BAD_REQUEST). */
export const idParamSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i),
});
