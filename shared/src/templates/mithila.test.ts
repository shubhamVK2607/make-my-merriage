import { describe, expect, it } from 'vitest';
import { EVENT } from '../constants.js';
import { MITHILA_TEMPLATE, usuallyHeldAtFor } from './mithila.js';

describe('Mithila template', () => {
  it('has the 5 combined events, in order', () => {
    expect(MITHILA_TEMPLATE.map((entry) => entry.name)).toEqual([
      'Sagun and Tilak',
      'Matkor',
      'Haldi and Mehndi',
      'Wedding day',
      'Reception',
    ]);
  });

  it('gives every event its own new key, none of the first version’s keys', () => {
    const keys = MITHILA_TEMPLATE.map((entry) => entry.key);
    expect(new Set(keys).size).toBe(keys.length);
    for (const key of keys) {
      expect(key.startsWith('mithila.v2.')).toBe(true);
      expect(usuallyHeldAtFor(key)).toBeDefined();
    }
  });

  it('keeps names and descriptions inside the event limits, and the wedding day lists its steps', () => {
    for (const entry of MITHILA_TEMPLATE) {
      expect(entry.name.length).toBeLessThanOrEqual(EVENT.nameMaxLength);
      expect(entry.description.length).toBeLessThanOrEqual(EVENT.descriptionMaxLength);
    }
    const day = MITHILA_TEMPLATE.find((entry) => entry.key === 'mithila.v2.weddingDay');
    for (const step of ['Baraat', 'Varmala', 'Vivah', 'Kohbar', 'Vidai']) {
      expect(day?.description).toContain(step);
    }
  });

  it('still gives the hint for the first version’s keys, and nothing for an unknown key', () => {
    expect(usuallyHeldAtFor('mithila.haldi')).toBe('both');
    expect(usuallyHeldAtFor('mithila.vidai')).toBe('bride');
    expect(usuallyHeldAtFor('mithila.unknown')).toBeUndefined();
  });
});
