// Dark hero: headline, the two main buttons, and the dashboard picture with its floating chips.
import { Play } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { darkGradient, inner } from '../classes';
import { SIGNUP_PATH } from '../links';
import { HeroDashboard } from './HeroDashboard';
import { HeroGuestCard } from './HeroGuestCard';

export function Hero() {
  const { t } = useTranslation();

  return (
    <section className={`relative w-full overflow-hidden pt-14 pb-20 tablet:pb-24 ${darkGradient}`}>
      {/* Soft coloured glows behind the content. */}
      <div className="pointer-events-none absolute top-1/4 left-1/3 h-[500px] w-[500px] rounded-full bg-burgundy/25 blur-[120px]" />
      <div className="pointer-events-none absolute right-1/4 bottom-10 h-[400px] w-[400px] rounded-full bg-teal/15 blur-[100px]" />

      <div className={`${inner} relative flex flex-col items-center text-center`}>
        <p className="mb-6 inline-flex items-center rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-silver uppercase">
          {t('landing.hero.chip')}
        </p>

        <h1 className="max-w-4xl text-4xl leading-[1.12] font-semibold tracking-tight text-white tablet:text-5xl desktop:text-[60px]">
          <span>{t('landing.hero.line1')}</span>
          <br />
          <span className="text-teal-soft">{t('landing.hero.line2')}</span>
        </h1>

        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-silver tablet:text-[20px]">
          {t('landing.hero.subtitle')}
        </p>

        <div className="mt-8 mb-3 flex flex-wrap items-center justify-center gap-4">
          <Link
            to={SIGNUP_PATH}
            className="rounded-lg bg-white px-6 py-3 text-sm font-semibold text-burgundy shadow-md transition-all hover:shadow-lg motion-safe:hover:-translate-y-0.5"
          >
            {t('landing.hero.getStarted')}
          </Link>
          <a
            href="#how-it-works"
            className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-white/15 motion-safe:hover:-translate-y-0.5"
          >
            <Play aria-hidden="true" className="size-4.5" />
            <span>{t('landing.hero.seeHow')}</span>
          </a>
        </div>
        <p className="mb-12 text-xs text-silver/80 tablet:text-sm">{t('landing.hero.note')}</p>

        <div className="relative mx-auto mt-2 w-full max-w-5xl">
          <FloatingChips />
          <HeroDashboard />
          <HeroGuestCard />
        </div>
      </div>
    </section>
  );
}

/** The two white chips that float gently over the dashboard (tablet and up). */
function FloatingChips() {
  const { t } = useTranslation();
  const chip =
    'absolute z-30 hidden items-center rounded-full border border-card-border bg-white px-4 py-2 text-xs font-semibold text-ink shadow-xl tablet:flex';

  return (
    <div aria-hidden="true">
      <div className={`${chip} -top-4 left-6 gap-2.5 motion-safe:animate-float-up`}>
        <svg className="size-4 text-teal" fill="none" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" />
          <circle
            cx="12"
            cy="12"
            r="9"
            stroke="currentColor"
            strokeDasharray="56.5"
            strokeDashoffset="32"
            strokeLinecap="round"
            strokeWidth="3"
            transform="rotate(-90 12 12)"
          />
        </svg>
        {t('landing.hero.chipReplies')}
      </div>
      <div className={`${chip} top-12 -right-4 gap-2 motion-safe:animate-float-down`}>
        <span className="size-2 rounded-full bg-teal" />
        {t('landing.hero.chipHaldi')}
      </div>
    </div>
  );
}
