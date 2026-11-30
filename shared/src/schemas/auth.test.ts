// Unit tests for the sign up and log in schemas in auth.ts.
import { describe, expect, it } from 'vitest';
import { loginSchema, signupSchema } from './auth.js';

const good = { name: 'Riya Sharma', email: 'riya@example.com', password: 'secret123' };

/** The messages (translation keys) of every problem, or [] when the input is valid. */
function problems(input: unknown): string[] {
  const result = signupSchema.safeParse(input);
  return result.success ? [] : result.error.issues.map((issue) => issue.message);
}

describe('signupSchema', () => {
  it('trims and lowercases the email', () => {
    const result = signupSchema.parse({ ...good, email: '  Riya@Example.COM ' });
    expect(result.email).toBe('riya@example.com');
  });

  it('refuses bad emails, including a MongoDB operator object', () => {
    for (const email of ['', 'riya@', 'riya.example.com', { $ne: null }]) {
      expect(problems({ ...good, email })).toEqual(['validation.emailInvalid']);
    }
  });

  it('needs 8 or more characters, a letter and a number', () => {
    expect(problems({ ...good, password: '' })).toEqual(['validation.passwordCreate']);
    for (const password of ['abc1', 'abcdefgh', '12345678']) {
      expect(problems({ ...good, password })).toEqual(['validation.passwordWeak']);
    }
    expect(problems({ ...good, password: 'abcdefg1' })).toEqual([]);
  });

  it('refuses a password over 72 bytes', () => {
    expect(problems({ ...good, password: 'a1'.repeat(36) })).toEqual([]);
    expect(problems({ ...good, password: `${'a1'.repeat(36)}x` })).toEqual([
      'validation.passwordTooLong',
    ]);
  });

  it('accepts a Hindi name and checks the name', () => {
    expect(signupSchema.parse({ ...good, name: ' रिया शर्मा ' }).name).toBe('रिया शर्मा');
    expect(problems({ ...good, name: '   ' })).toEqual(['validation.nameRequired']);
    expect(problems({ ...good, name: 'a'.repeat(81) })).toEqual(['validation.nameTooLong']);
  });

  it('removes unknown fields', () => {
    expect(signupSchema.parse({ ...good, isAdmin: true })).toEqual(good);
  });
});

describe('loginSchema', () => {
  it('does not check password strength, only that one was typed', () => {
    expect(loginSchema.safeParse({ email: good.email, password: 'abc' }).success).toBe(true);
    const empty = loginSchema.safeParse({ email: good.email, password: '' });
    expect(empty.error?.issues.map((issue) => issue.message)).toEqual([
      'validation.passwordRequired',
    ]);
  });
});
