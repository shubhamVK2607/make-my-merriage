// The Google Maps Embed address: needs a key and some venue text, and encodes both. The keys here are made up.
import { describe, expect, it } from 'vitest';
import { embedMapUrl } from './embedMap';

describe('embedMapUrl', () => {
  it('builds the place-mode address with the venue and address encoded', () => {
    expect(
      embedMapUrl('FAKE_key-123', {
        venueName: 'Courtyard & Co',
        address: 'Boring Road, Patna 800001',
      }),
    ).toBe(
      'https://www.google.com/maps/embed/v1/place?key=FAKE_key-123&q=Courtyard%20%26%20Co%2C%20Boring%20Road%2C%20Patna%20800001',
    );
  });

  it('works with the address alone or the venue name alone', () => {
    expect(embedMapUrl('k', { address: 'Boring Road' })).toContain('&q=Boring%20Road');
    expect(embedMapUrl('k', { venueName: 'Maurya Hotel' })).toContain('&q=Maurya%20Hotel');
  });

  it('encodes characters that could break out of the address, in the key and in the text', () => {
    const url = embedMapUrl('a&b=c', { address: 'x&key=other#frag?y' }) ?? '';
    expect(url).toBe(
      'https://www.google.com/maps/embed/v1/place?key=a%26b%3Dc&q=x%26key%3Dother%23frag%3Fy',
    );
    expect(new URL(url).searchParams.getAll('key')).toEqual(['a&b=c']);
  });

  it('gives nothing without a key, or without a venue name and an address', () => {
    expect(embedMapUrl(null, { address: 'Patna' })).toBeNull();
    expect(embedMapUrl(undefined, { address: 'Patna' })).toBeNull();
    expect(embedMapUrl('', { address: 'Patna' })).toBeNull();
    expect(embedMapUrl('k', {})).toBeNull();
  });
});
