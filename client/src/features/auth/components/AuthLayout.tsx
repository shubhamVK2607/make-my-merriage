// The shared frame for Log in and Sign up (plan auth.md 2.1, question 15). Desktop: dark panel 45%,
// white panel 55% with "Back to home", a 400 px column and the legal links. Below 1024 px the dark
// panel is hidden and a small logo row sits at the top. Sign up adds a short privacy line next to
// the legal links.
import type { ReactNode } from 'react';
import { ArrowLeft, Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Logo } from '@/features/landing/components/Logo';
import { BrandPanel } from './BrandPanel';

// TODO: point Privacy policy and Terms at their real pages once they exist (as in the landing footer).
const legalLinks = [
  { href: '#', labelKey: 'auth.legal.privacy' },
  { href: '#', labelKey: 'auth.legal.terms' },
] as const;

interface AuthLayoutProps {
  /** The white card on the dark panel. */
  card: ReactNode;
  /** A short line left of the legal links (Sign up: "Your guest list and photos stay private."). */
  footerNote?: string;
  children: ReactNode;
}

export function AuthLayout({ card, footerNote, children }: AuthLayoutProps) {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-dvh bg-white">
      <BrandPanel card={card} />

      <main className="flex min-w-0 flex-1 flex-col justify-between px-5 py-6 tablet:px-12 desktop:p-12">
        <div className="flex items-center justify-between desktop:justify-end">
          <div className="flex items-center gap-2 desktop:hidden">
            <Logo />
            <span className="font-semibold tracking-tight text-ink">{t('app.name')}</span>
          </div>
          <Link
            to="/"
            className="group inline-flex items-center gap-1.5 py-1 text-sm text-ink-secondary transition-colors hover:text-ink"
          >
            <ArrowLeft
              aria-hidden="true"
              className="size-[18px] motion-safe:transition-transform motion-safe:group-hover:-translate-x-0.5"
            />
            {t('auth.backHome')}
          </Link>
        </div>

        <div className="mx-auto my-10 flex w-full max-w-[400px] flex-col">{children}</div>

        <footer
          className={`flex flex-col items-center gap-3 pb-2 tablet:flex-row ${
            footerNote ? 'tablet:justify-between' : 'justify-center'
          }`}
        >
          {footerNote && (
            <p className="flex items-center gap-1.5 text-xs text-ink-secondary">
              <Lock aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.75} />
              <span>{footerNote}</span>
            </p>
          )}
          <nav aria-label={t('auth.legal.label')} className="flex items-center gap-6">
            {legalLinks.map(({ href, labelKey }) => (
              <a
                key={labelKey}
                href={href}
                className="text-xs text-ink-secondary transition-colors hover:text-ink"
              >
                {t(labelKey)}
              </a>
            ))}
          </nav>
        </footer>
      </main>
    </div>
  );
}
