// Cleans a website address while it is typed (plan setup.md 2.4): letters become lowercase, accents are
// dropped, and spaces or any other characters become one hyphen. Hyphens at the start or end are kept,
// so typing is never blocked; the address check judges them.
export function cleanSlugInput(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
}
