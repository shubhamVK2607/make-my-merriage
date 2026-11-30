// Link lists for the footer columns. Labels are translation keys.
import { LOGIN_PATH, SIGNUP_PATH } from '../../links';

const k = 'landing.footer.links';

/** "Product": each link scrolls to a section on this page. */
export const productLinks = [
  { href: '#features', labelKey: `${k}.features` },
  { href: '#how-it-works', labelKey: `${k}.howItWorks` },
  { href: '#photos', labelKey: `${k}.photos` },
  { href: '#guest-page', labelKey: `${k}.guestPage` },
  { href: '#faq', labelKey: `${k}.faq` },
] as const;

/** "Start": app pages use `to` (router link); the rest use a plain `href`. */
export const startLinks = [
  { to: LOGIN_PATH, labelKey: `${k}.login` },
  { to: SIGNUP_PATH, labelKey: `${k}.getStarted` },
  // TODO: point Privacy and Terms at their real pages once they exist.
  { href: '#', labelKey: `${k}.privacy` },
  { href: '#', labelKey: `${k}.terms` },
] as const;

/** "Coming soon": text rows only, not links. */
export const comingSoonItems = ['hindi', 'templates', 'whatsapp'] as const;
