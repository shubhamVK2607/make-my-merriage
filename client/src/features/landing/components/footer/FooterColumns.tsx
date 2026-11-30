// The four footer columns: brand, Product, Start and Coming soon.
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Logo } from '../Logo';
import { ComingSoon } from './ComingSoon';
import { productLinks, startLinks } from './footerLinks';

const titleClass = 'text-[13px] font-semibold tracking-wider text-white/60 uppercase';
const linkClass = 'text-white/80 transition-colors hover:text-white';
const linkColumn = 'col-span-6 flex flex-col gap-3.5 desktop:col-span-2';

export function FooterColumns() {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-12 gap-8 desktop:gap-10">
      {/* Brand */}
      <div className="col-span-12 flex flex-col items-start gap-3 desktop:col-span-5">
        <div className="flex items-center gap-2.5">
          <Logo />
          <span className="font-display text-xl font-semibold tracking-tight text-white">
            {t('app.name')}
          </span>
        </div>
        <p className="mt-1 text-[15px] text-silver">{t('landing.footer.tagline')}</p>
        <p className="text-[13px] text-white/60">{t('landing.footer.madeFor')}</p>
      </div>

      <nav aria-label={t('landing.footer.product')} className={linkColumn}>
        <h2 className={titleClass}>{t('landing.footer.product')}</h2>
        <ul className="flex flex-col gap-2.5 text-[15px]">
          {productLinks.map((link) => (
            <li key={link.href}>
              <a href={link.href} className={linkClass}>
                {t(link.labelKey)}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <nav aria-label={t('landing.footer.start')} className={linkColumn}>
        <h2 className={titleClass}>{t('landing.footer.start')}</h2>
        <ul className="flex flex-col gap-2.5 text-[15px]">
          {startLinks.map((link) => (
            <li key={link.labelKey}>
              {'to' in link ? (
                <Link to={link.to} className={linkClass}>
                  {t(link.labelKey)}
                </Link>
              ) : (
                <a href={link.href} className={linkClass}>
                  {t(link.labelKey)}
                </a>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <ComingSoon titleClass={titleClass} />
    </div>
  );
}
