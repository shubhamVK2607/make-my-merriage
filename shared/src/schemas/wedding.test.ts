// Unit tests for the wedding setup schemas (plan setup.md section 8).
import { describe, expect, it } from 'vitest';
import { createWeddingSchema } from './wedding.js';

const valid = { brideName: 'Riya', groomName: 'Arjun', date: '2027-02-27', city: 'Patna' };

function issues(input: object) {
  const result = createWeddingSchema.safeParse(input);
  return result.success ? [] : result.error.issues.map((i) => `${i.path.join('.')}:${i.message}`);
}

describe('createWeddingSchema', () => {
  it('trims names and accepts Hindi', () => {
    const parsed = createWeddingSchema.parse({ ...valid, brideName: '  रिया ', groomName: 'अर्जुन' });
    expect(parsed.brideName).toBe('रिया');
    expect(parsed.groomName).toBe('अर्जुन');
  });

  it('refuses empty and 61-character names', () => {
    expect(issues({ ...valid, brideName: '   ', groomName: 'A'.repeat(61) })).toEqual([
      'brideName:validation.brideNameRequired',
      'groomName:validation.weddingNameTooLong',
    ]);
  });

  it('refuses a date that does not exist or is not YYYY-MM-DD', () => {
    expect(issues({ ...valid, date: '2027-02-30' })).toEqual(['date:validation.dateInvalid']);
    expect(issues({ ...valid, date: '27/02/2027' })).toEqual(['date:validation.dateInvalid']);
  });

  it('lowercases the slug and refuses one that starts with a hyphen', () => {
    expect(createWeddingSchema.parse({ ...valid, slug: ' Riya-Arjun ' }).slug).toBe('riya-arjun');
    expect(issues({ ...valid, slug: '-riya' })).toEqual(['slug:validation.slugInvalid']);
  });

  it('treats empty optional text and null as "not set"', () => {
    const parsed = createWeddingSchema.parse({ ...valid, welcomeMessage: '  ', tagline: null });
    expect(parsed.welcomeMessage).toBeUndefined();
    expect(parsed.tagline).toBeUndefined();
  });

  it('removes unknown fields', () => {
    const parsed = createWeddingSchema.parse({
      ...valid,
      websiteStatus: 'published',
      photoToken: 'abc',
    });
    expect(parsed).not.toHaveProperty('websiteStatus');
    expect(parsed).not.toHaveProperty('photoToken');
  });
});
