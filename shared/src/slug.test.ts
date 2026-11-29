// Unit tests for the website address helpers in slug.ts.
import { describe, expect, it } from 'vitest';
import { SLUG_MAX_LENGTH } from './constants.js';
import { isReservedSlug, isValidSlug, makeSlug } from './slug.js';

describe('makeSlug', () => {
  it('builds the PRD example', () => {
    expect(makeSlug('Riya', 'Arjun', '2027-02-27')).toBe('riya-arjun-27feb');
  });

  it('lowercases and turns spaces and symbols into single hyphens', () => {
    expect(makeSlug('  Riya  Kumari ', "D'Souza & Co", '2027-12-05')).toBe(
      'riya-kumari-d-souza-co-5dec',
    );
  });

  it('removes accents', () => {
    expect(makeSlug('Zoë', 'José', '2027-01-09')).toBe('zoe-jose-9jan');
  });

  it('skips a name with no Latin letters', () => {
    expect(makeSlug('रिया', 'Arjun', '2027-02-27')).toBe('arjun-27feb');
  });

  it('uses "wedding" when neither name has Latin letters', () => {
    expect(makeSlug('रिया', 'अर्जुन', '2027-02-27')).toBe('wedding-27feb');
  });

  it('never goes over the maximum length, even with very long names', () => {
    const slug = makeSlug('A'.repeat(60), 'B'.repeat(60), '2027-11-30');
    expect(slug.length).toBeLessThanOrEqual(SLUG_MAX_LENGTH);
    expect(isValidSlug(slug)).toBe(true);
  });

  it('always produces a valid slug', () => {
    expect(isValidSlug(makeSlug('Riya', 'Arjun', '2027-02-27'))).toBe(true);
    expect(isValidSlug(makeSlug('-- Riya --', '!!', '2027-02-27'))).toBe(true);
  });

  it('rejects a date that is not YYYY-MM-DD', () => {
    expect(() => makeSlug('Riya', 'Arjun', '27/02/2027')).toThrow();
    expect(() => makeSlug('Riya', 'Arjun', '2027-13-01')).toThrow();
  });
});

describe('isValidSlug', () => {
  it('accepts lowercase letters, digits and inner hyphens', () => {
    expect(isValidSlug('riya-arjun-27feb')).toBe(true);
  });

  it('rejects bad characters, edge hyphens and wrong lengths', () => {
    expect(isValidSlug('Riya-Arjun')).toBe(false);
    expect(isValidSlug('-riya')).toBe(false);
    expect(isValidSlug('riya-')).toBe(false);
    expect(isValidSlug('ab')).toBe(false);
    expect(isValidSlug('a'.repeat(41))).toBe(false);
  });

  it('rejects reserved words', () => {
    expect(isReservedSlug('admin')).toBe(true);
    expect(isValidSlug('admin')).toBe(false);
    expect(isValidSlug('health')).toBe(false);
  });
});
