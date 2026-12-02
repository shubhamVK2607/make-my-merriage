import { describe, expect, it } from 'vitest';
import { cleanSlugInput } from './slugInput';

describe('cleanSlugInput', () => {
  it('lowercases and turns other characters into one hyphen', () => {
    expect(cleanSlugInput('Riya Arjun!!')).toBe('riya-arjun-');
    expect(cleanSlugInput('RIYA--x')).toBe('riya-x');
  });
});
