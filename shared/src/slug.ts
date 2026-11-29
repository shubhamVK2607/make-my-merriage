// Website address (slug) helpers. makeSlug() suggests an address like `riya-arjun-27feb`
// from the names and the wedding date (PRD 7.2 WED-2, PRD section 9, database document 4.4).
import { RESERVED_SLUGS, SLUG_MAX_LENGTH, SLUG_MIN_LENGTH, SLUG_PATTERN } from './constants.js';

const MONTHS = [
  'jan',
  'feb',
  'mar',
  'apr',
  'may',
  'jun',
  'jul',
  'aug',
  'sep',
  'oct',
  'nov',
  'dec',
] as const;

/** Longest a single name part may be, so that `name-name-27feb` always fits in 40 characters. */
const NAME_PART_MAX = 16;

/** Turns any text into lowercase letters, digits and single hyphens. Accents are removed. */
function toSlugPart(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, NAME_PART_MAX)
    .replace(/-+$/g, '');
}

/** `2027-02-27` becomes `27feb`. Throws if the date is not a real YYYY-MM-DD date. */
function datePart(date: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) throw new Error(`Invalid date "${date}". Expected YYYY-MM-DD.`);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const monthName = MONTHS[month - 1];
  if (!monthName || day < 1 || day > 31) throw new Error(`Invalid date "${date}".`);
  return `${day}${monthName}`;
}

/**
 * Suggests a website address from the bride's name, the groom's name and the wedding date.
 * Example: makeSlug('Riya', 'Arjun', '2027-02-27') returns 'riya-arjun-27feb'.
 * Names with no Latin letters (for example Hindi) are skipped; if both are skipped the
 * word `wedding` is used instead. The server still checks that the address is free.
 */
export function makeSlug(brideName: string, groomName: string, date: string): string {
  const names = [toSlugPart(brideName), toSlugPart(groomName)].filter(Boolean);
  const parts = names.length > 0 ? names : ['wedding'];
  return [...parts, datePart(date)].join('-');
}

export function isReservedSlug(slug: string): boolean {
  return (RESERVED_SLUGS as readonly string[]).includes(slug);
}

/** True when the slug has the right length and characters and is not a reserved word. */
export function isValidSlug(slug: string): boolean {
  return (
    slug.length >= SLUG_MIN_LENGTH &&
    slug.length <= SLUG_MAX_LENGTH &&
    SLUG_PATTERN.test(slug) &&
    !isReservedSlug(slug)
  );
}
