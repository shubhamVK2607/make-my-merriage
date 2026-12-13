// The "Open in Google Maps" link rules: the saved link wins, then a search link made from the venue name and address, then nothing.
import { describe, expect, it } from 'vitest';
import { hasVenue, venueMapLink } from './venueLink';

describe('venueMapLink', () => {
  it('uses the saved map link as it is', () => {
    expect(
      venueMapLink({
        venueName: 'Maurya Hotel',
        address: 'Fraser Road, Patna',
        mapLink: 'https://maps.app.goo.gl/abc123',
      }),
    ).toBe('https://maps.app.goo.gl/abc123');
  });

  it('makes the Google Maps search link from the venue and the address when there is no saved link', () => {
    expect(
      venueMapLink({ venueName: 'Courtyard & Co', address: 'Boring Road, Patna 800001' }),
    ).toBe(
      'https://www.google.com/maps/search/?api=1&query=Courtyard%20%26%20Co%2C%20Boring%20Road%2C%20Patna%20800001',
    );
  });

  it('uses the address alone when there is no venue name', () => {
    expect(venueMapLink({ address: 'Boring Road, Patna' })).toBe(
      'https://www.google.com/maps/search/?api=1&query=Boring%20Road%2C%20Patna',
    );
  });

  it('uses the venue name alone when there is no address and no saved link', () => {
    expect(venueMapLink({ venueName: 'Maurya Hotel' })).toBe(
      'https://www.google.com/maps/search/?api=1&query=Maurya%20Hotel',
    );
  });

  it('gives nothing without a saved link, a venue name and an address', () => {
    expect(venueMapLink({})).toBeNull();
  });

  it('ignores a saved link that is not a web address and falls back to the address', () => {
    expect(venueMapLink({ address: 'Patna', mapLink: 'javascript:alert(1)' })).toBe(
      'https://www.google.com/maps/search/?api=1&query=Patna',
    );
    expect(venueMapLink({ mapLink: 'javascript:alert(1)' })).toBeNull();
  });
});

describe('hasVenue', () => {
  it('is true with a venue name, an address or a map link, and false with none', () => {
    expect(hasVenue({ venueName: 'Maurya Hotel' })).toBe(true);
    expect(hasVenue({ address: 'Patna' })).toBe(true);
    expect(hasVenue({ mapLink: 'https://maps.app.goo.gl/x' })).toBe(true);
    expect(hasVenue({})).toBe(false);
  });
});
