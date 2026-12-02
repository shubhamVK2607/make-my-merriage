// Random tokens for links (architecture document 7.4, database document 8). They come from Node's secure
// random generator, never from a counter or a name, and use an alphabet without look-alike characters
// (no i, l, o, 0 or 1), so a token read aloud or copied by hand is not mistaken.
import { randomInt } from 'node:crypto';

const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

/** `length` random characters from the alphabet above. */
export function randomToken(length: number): string {
  let token = '';
  for (let i = 0; i < length; i += 1) token += ALPHABET[randomInt(ALPHABET.length)];
  return token;
}
