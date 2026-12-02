// The dark left panel of the Log in / Sign up screen (desktop only): logo, heading, a sample card
// and a privacy line. It is decoration, so screen readers skip it.
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { DarkPanel } from '@/components/DarkPanel';

export function BrandPanel({ card }: { card: ReactNode }) {
  const { t } = useTranslation();

  return (
    <DarkPanel>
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
    </DarkPanel>
  );
}
