// The address of the Google Maps Embed API frame in "place" mode (events detail page, Venue card). The key and the
// venue text are both URL-encoded. The key is public by design (restricted by website in Google Cloud) but is never
// logged or printed. Returns null when there is no key or nothing to look up, and the card keeps its picture.
import { venueText } from './venueLink';
import type { Event } from '@mmm/shared';

const GOOGLE_MAPS_EMBED = 'https://www.google.com/maps/embed/v1/place';

export function embedMapUrl(
  key: string | null | undefined,
  venue: Pick<Event, 'venueName' | 'address'>,
): string | null {
  const text = venueText(venue);
  if (!key || !text) return null;
  return `${GOOGLE_MAPS_EMBED}?key=${encodeURIComponent(key)}&q=${encodeURIComponent(text)}`;
}
