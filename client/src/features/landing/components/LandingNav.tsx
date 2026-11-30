// Sticky top bar: brand, section links (hidden on phones, as in the design) and the two account buttons.
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { inner } from '../classes';
import { LOGIN_PATH, SIGNUP_PATH, sectionLinks } from '../links';
import { Logo } from './Logo';

export function LandingNav() {
  const { t } = useTranslation();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-ink/80 backdrop-blur-md">
      <div className={`${inner} flex h-16 items-center justify-between gap-4`}>
        <a href="#top" aria-label={t('landing.nav.home')} className="flex items-center gap-2.5">
          <Logo />
          {/* The name is hidden on very narrow phones so the buttons still fit. */}
          <span className="hidden text-base font-semibold tracking-tight text-white min-[25rem]:inline">
            {t('app.name')}
          </span>
        </a>

        {/* The design shows these links from 768 px wide. */}
        <nav
          aria-label={t('landing.nav.label')}
          className="hidden items-center gap-8 min-[48rem]:flex"
        >
          {sectionLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-silver transition-colors hover:text-white"
            >
              {t(link.labelKey)}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-4 tablet:gap-6">
          <Link
            to={LOGIN_PATH}
            className="text-sm font-medium text-silver transition-colors hover:text-white"
          >
            {t('landing.nav.login')}
          </Link>
          <Link
            to={SIGNUP_PATH}
            className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-burgundy shadow-sm transition-all hover:bg-stone-frame hover:shadow"
          >
            {t('landing.nav.getStarted')}
          </Link>
        </div>
      </div>
    </header>
  );
}
