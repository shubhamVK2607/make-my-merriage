// Where "Open in Google Maps" leads (events detail page, Venue card). Three rules, in this order:
// 1. the saved map link, when there is one (the shared schema only lets `http://` and `https://` links in);
// 2. otherwise, when there is a venue name or an address (the same text the embedded map looks up), the standard
//    Google Maps search link made from them (no API key, no map service of ours);
// 3. otherwise nothing, and the card shows no button.
// Pure, so it is easy to test.
import type { Event } from '@mmm/shared';

const GOOGLE_MAPS_SEARCH = 'https://www.google.com/maps/search/?api=1&query=';

type VenueFields = Pick<Event, 'venueName' | 'address' | 'mapLink'>;

/** The venue name and the address as one line of text ("Maurya Hotel, Fraser Road, Patna"), or '' when neither is set. */
export function venueText({ venueName, address }: VenueFields): string {
  return [venueName, address].filter(Boolean).join(', ');
}

export function venueMapLink(fields: VenueFields): string | null {
  // Checked again here, so a stored link that is not a web address can never become a `javascript:` link.
  if (fields.mapLink && /^https?:\/\//i.test(fields.mapLink)) return fields.mapLink;
  const text = venueText(fields);
  if (!text) return null;
  return `${GOOGLE_MAPS_SEARCH}${encodeURIComponent(text)}`;
}

/** True when the event has anything to show in the Venue card besides "No venue yet". */
export function hasVenue({ venueName, address, mapLink }: VenueFields): boolean {
  return Boolean(venueName || address || mapLink);
}
