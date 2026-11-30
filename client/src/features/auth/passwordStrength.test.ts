import { describe, expect, it } from 'vitest';
import { passwordStrength } from './passwordStrength';

describe('passwordStrength', () => {
  it('abc: only "a letter" is met, one part filled', () => {
    const result = passwordStrength('abc');
    expect(result.rules).toEqual({ length: false, letter: true, number: false });
    expect(result.ok).toBe(false);
    expect(result.filled).toBe(1);
  });

  it('abcdefgh: two rules met (length and letter), two parts filled', () => {
    const result = passwordStrength('abcdefgh');
    expect(result.rules).toEqual({ length: true, letter: true, number: false });
    expect(result.filled).toBe(2);
  });

  it('secret123x: all three rules met, three parts filled', () => {
    const result = passwordStrength('secret123x');
    expect(result.ok).toBe(true);
    expect(result.filled).toBe(3);
  });

  it('the 4th part needs all three rules plus 12+ characters or a symbol', () => {
    expect(passwordStrength('secret123x!').filled).toBe(4);
    expect(passwordStrength('secret123xyz').filled).toBe(4);
    // Long, but no letter or number: the 4th part stays empty.
    expect(passwordStrength('!!!!!!!!!!!!').filled).toBe(1);
  });
});
