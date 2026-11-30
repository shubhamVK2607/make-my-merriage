// Top of the dark closing block: title, one last "Get started" button and the tagline.
// The dark background comes from the wrapper in LandingPage, shared with the footer.
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { inner } from '../classes';
import { SIGNUP_PATH } from '../links';
import { Reveal } from './Reveal';

export function FinalBand() {
  const { t } = useTranslation();

  return (
    <section aria-labelledby="final-band-title" className="relative pt-20">
      <Reveal className={`${inner} flex flex-col items-center pb-16 text-center`}>
        <h2
          id="final-band-title"
          className="text-3xl leading-tight font-semibold tracking-tight text-white tablet:text-4xl desktop:text-[46px]"
        >
          {t('landing.finalBand.title')}
        </h2>
        <Link
          to={SIGNUP_PATH}
          className="mt-8 mb-4 inline-flex items-center justify-center rounded-xl bg-white px-8 py-3.5 text-[15px] font-semibold text-ink shadow-lg transition-all hover:bg-stone-frame hover:shadow-xl motion-safe:hover:-translate-y-0.5"
        >
          {t('landing.finalBand.cta')}
        </Link>
        <p className="text-sm text-white/70">{t('landing.finalBand.tagline')}</p>
      </Reveal>
    </section>
  );
}
