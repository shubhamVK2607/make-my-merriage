// The dark left panel used by Log in, Sign up and wedding setup (desktop only): the gradient, two soft
// glows and the logo row at the top. What goes in the middle and at the bottom is up to each screen.
// It is decoration, so screen readers skip it.
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Logo } from '@/features/landing/components/Logo';

export function DarkPanel({ children }: { children: ReactNode }) {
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

      {children}
    </div>
  );
}
