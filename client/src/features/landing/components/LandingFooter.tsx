// Footer, on the same dark background as the final band: four columns, the copyright row and
// a large faded wordmark at the very bottom.
import { useTranslation } from 'react-i18next';
import { inner } from '../classes';
import { FooterColumns } from './footer/FooterColumns';
import { Wordmark } from './footer/Wordmark';

export function LandingFooter() {
  const { t } = useTranslation();

  return (
    <footer className="relative">
      <div className={inner}>
        <div className="border-t border-white/12 pt-16 pb-12">
          <FooterColumns />
          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-[13px] text-white/60 tablet:flex-row">
            <p>{t('landing.footer.copyright')}</p>
            <p>{t('landing.footer.legal')}</p>
          </div>
        </div>
      </div>
      <Wordmark />
    </footer>
  );
}
