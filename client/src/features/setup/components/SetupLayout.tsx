// The setup frame (plan setup.md 2.2): the dark panel on the left (heading, steps, glance card) and
// the white panel with the top bar, a 440 px column and the legal links. Below 1024 px only the white
// panel shows, with the logo row on top.
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { DarkPanel } from '@/components/DarkPanel';
import { LegalLinks } from '@/components/LegalLinks';
import type { SetupStep } from '../setupSteps';
import { SetupSteps } from './SetupSteps';
import { TopBar } from './TopBar';

interface SetupLayoutProps {
  step: SetupStep;
  glance: ReactNode;
  children: ReactNode;
}

export function SetupLayout({ step, glance, children }: SetupLayoutProps) {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-dvh bg-white">
      <DarkPanel>
        <div className="relative my-auto flex max-w-[480px] flex-col py-10">
          <p className="text-[44px] leading-[52px] font-semibold tracking-[-0.02em] text-white">
            {t('weddingSetup.panel.heading')}
          </p>
          <p className="mt-3 text-[17px] leading-[26px] text-silver">
            {t('weddingSetup.panel.subtitle')}
          </p>
          <SetupSteps current={step} />
        </div>
        {glance}
      </DarkPanel>

      <main className="flex min-w-0 flex-1 flex-col justify-between px-5 py-6 tablet:px-12 desktop:p-12">
        <TopBar />
        <div className="mx-auto my-10 flex w-full max-w-[440px] flex-col">{children}</div>
        <footer className="flex justify-center pb-2">
          <LegalLinks dot />
        </footer>
      </main>
    </div>
  );
}
