// How the Sign up strength hint looks for a password (plan auth.md, answer 17).
// The three rules come from the shared schema, so the hint and the server always agree.
// The bar has 4 parts: one for each rule met, and the 4th for a stronger password
// (12 or more characters, or a symbol). Only the three rules are required.
import { AUTH, passwordRules } from '@mmm/shared';

export type PasswordRule = 'length' | 'letter' | 'number';

export const PASSWORD_RULES: readonly PasswordRule[] = ['length', 'letter', 'number'];

export const STRENGTH_PARTS = 4;

export interface PasswordStrength {
  rules: Record<PasswordRule, boolean>;
  /** True when all three required rules are met. */
  ok: boolean;
  /** How many bar parts to fill, 0 to 4. */
  filled: number;
}

/** A symbol is anything that is not a letter, a digit or a space. */
const SYMBOL = /[^\p{L}\p{Nd}\s]/u;

export function passwordStrength(password: string): PasswordStrength {
  const rules = passwordRules(password);
  const met = PASSWORD_RULES.filter((rule) => rules[rule]).length;
  const ok = met === PASSWORD_RULES.length;
  const stronger =
    Array.from(password).length >= AUTH.passwordStrongLength || SYMBOL.test(password);

  return { rules, ok, filled: met + (ok && stronger ? 1 : 0) };
}
