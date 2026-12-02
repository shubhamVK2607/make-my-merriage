// What to show under the website address (plan setup.md 2.4), worked out from the typed value and the
// latest address check. A value that clearly cannot be an address is judged here, without asking the server.
import { isReservedSlug, isValidSlug, type SlugCheck } from '@mmm/shared';

export type SlugStatus = 'checking' | 'available' | 'taken' | 'reserved' | 'invalid' | 'failed';

interface CheckState {
  /** True once typing has stopped and the check is for the value on screen. */
  settled: boolean;
  data: SlugCheck | undefined;
  isError: boolean;
}

export function slugStatus(slug: string, check: CheckState): SlugStatus {
  if (!isValidSlug(slug)) return isReservedSlug(slug) ? 'reserved' : 'invalid';
  if (!check.settled) return 'checking';
  if (check.data) {
    if (check.data.available) return 'available';
    return check.data.reason ?? 'invalid';
  }
  if (check.isError) return 'failed';
  return 'checking';
}

/**
 * Splits a website address around the slug, so the field can show the same form:
 * `https://` + slug + `.makemymarriage.com`, or `http://localhost:5173/` + slug.
 */
export function splitAddress(websiteUrl: string, slug: string): { prefix: string; suffix: string } {
  if (websiteUrl.endsWith(`/${slug}`)) {
    return { prefix: websiteUrl.slice(0, websiteUrl.length - slug.length), suffix: '' };
  }
  const scheme = websiteUrl.slice(0, websiteUrl.indexOf('://') + 3);
  return { prefix: scheme, suffix: websiteUrl.slice(scheme.length + slug.length) };
}

/** `https://riya-arjun.makemymarriage.com` becomes `riya-arjun.makemymarriage.com`. */
export function withoutScheme(url: string): string {
  return url.replace(/^https?:\/\//, '');
}
