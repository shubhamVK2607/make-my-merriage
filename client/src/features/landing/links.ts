// Links used by the landing page navigation and footer.

export const LOGIN_PATH = '/app/login';
export const SIGNUP_PATH = '/app/signup';

/** Menu links that scroll to a section on this page. */
export const sectionLinks = [
  { href: '#features', labelKey: 'landing.nav.features' },
  { href: '#how-it-works', labelKey: 'landing.nav.howItWorks' },
  { href: '#privacy', labelKey: 'landing.nav.privacy' },
  { href: '#faq', labelKey: 'landing.nav.faq' },
] as const;
