// The dark left panel of the Log in / Sign up screen (desktop only): logo, heading, a sample card
// and a privacy line. It is decoration, so screen readers skip it.
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Logo } from '@/features/landing/components/Logo';

export function BrandPanel({ card }: { card: ReactNode }) {
  const { t } = useTranslation();

  return (
    <div
      aria-hidden="true"
      className="relative hidden w-[45%] shrink-0 flex-col justify-between overflow-hidden bg-linear-145 from-ink via-hero-mid via-55% to-burgundy-dark p-14 select-none desktop:flex"
    >
      {/* Two soft glows, burgundy top left and teal bottom right. */}
      <div className="pointer-events-none absolute -top-32 -left-32 size-[480px] rounded-full bg-radial from-burgundy to-transparent to-70% opacity-35 blur-3xl" />
      <div className="pointer-events-none absolute right-4 bottom-10 size-[380px] rounded-full bg-radial from-teal to-transparent to-75% opacity-20 blur-3xl" />

      <div className="relative flex items-center gap-3">
        <Logo className="size-10 text-lg" />
        <span className="text-xl leading-6 font-semibold tracking-tight text-white">
          {t('app.name')}
        </span>
      </div>

      <div className="relative my-auto flex max-w-[500px] flex-col gap-6 py-10">
        <p className="flex flex-col text-[clamp(2.5rem,4.4vw,3.5rem)] leading-[1.15] font-semibold tracking-[-0.025em] text-white">
          <span className="whitespace-nowrap">{t('auth.brand.line1')}</span>
          <span className="whitespace-nowrap">{t('auth.brand.line2')}</span>
          <span className="whitespace-nowrap text-teal-soft">{t('auth.brand.line3')}</span>
        </p>
        <p className="text-lg leading-[26px] text-silver">{t('auth.brand.subtitle')}</p>
        <div className="mt-3 w-full max-w-[360px]">{card}</div>
      </div>

      <p className="relative text-[13px] text-white/60">{t('auth.brand.privateNote')}</p>
    </div>
  );
}
