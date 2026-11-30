// Zod schemas for sign up and log in (API document section 5), used by the form and the server.
// Error messages are translation keys (`validation.*`); the client shows the English text from
// client/src/locales/en/translation.json. Unknown fields are removed (Zod objects strip them).
import { z } from 'zod';
import { AUTH } from '../constants.js';

/** Length in UTF-8 bytes, as bcrypt counts it (a Hindi letter takes 3 bytes). */
export function byteLength(text: string): number {
  let bytes = 0;
  for (const char of text) {
    const code = char.codePointAt(0) ?? 0;
    bytes += code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4;
  }
  return bytes;
}

/** Which of the three password rules a password meets. The strength hint shows the same rules. */
export function passwordRules(password: string) {
  return {
    length: Array.from(password).length >= AUTH.passwordMinLength,
    letter: /\p{L}/u.test(password),
    number: /\p{Nd}/u.test(password),
  };
}

export const emailSchema = z
  .string({ error: 'validation.emailInvalid' })
  .trim()
  .toLowerCase()
  .max(AUTH.emailMaxLength, { error: 'validation.emailTooLong', abort: true })
  .pipe(z.email({ error: 'validation.emailInvalid' }));

const notTooLong = (password: string) => byteLength(password) <= AUTH.passwordMaxBytes;

/** A new password (sign up): 8+ characters, a letter and a number, at most 72 bytes. */
export const newPasswordSchema = z
  .string({ error: 'validation.passwordCreate' })
  .min(1, { error: 'validation.passwordCreate', abort: true })
  .refine(notTooLong, { error: 'validation.passwordTooLong', abort: true })
  .refine((password) => Object.values(passwordRules(password)).every(Boolean), {
    error: 'validation.passwordWeak',
  });

export const signupSchema = z.object({
  name: z
    .string({ error: 'validation.nameRequired' })
    .trim()
    .min(1, { error: 'validation.nameRequired', abort: true })
    .max(AUTH.nameMaxLength, { error: 'validation.nameTooLong' }),
  email: emailSchema,
  password: newPasswordSchema,
});

/** Log in only checks that a password was typed, so every wrong password gets the same answer. */
export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string({ error: 'validation.passwordRequired' })
    .min(1, { error: 'validation.passwordRequired', abort: true })
    .refine(notTooLong, { error: 'validation.passwordTooLong' }),
});
