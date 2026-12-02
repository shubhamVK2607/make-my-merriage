// "Privacy policy" and "Terms" at the bottom of the Log in, Sign up and setup screens.
// `dot` puts a small dot between them, as in the setup frames.
import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';

// TODO: point Privacy policy and Terms at their real pages once they exist (as in the landing footer).
const legalLinks = [
  { href: '#', labelKey: 'auth.legal.privacy' },
  { href: '#', labelKey: 'auth.legal.terms' },
] as const;

export function LegalLinks({ dot = false }: { dot?: boolean }) {
  const { t } = useTranslation();
  return (
    <nav
      aria-label={t('auth.legal.label')}
      className={`flex items-center ${dot ? 'gap-4' : 'gap-6'}`}
    >
      {legalLinks.map(({ href, labelKey }, index) => (
        <Fragment key={labelKey}>
          {dot && index > 0 && (
            <span aria-hidden="true" className="text-xs text-silver">
              •
            </span>
          )}
          <a href={href} className="text-xs text-ink-secondary transition-colors hover:text-ink">
            {t(labelKey)}
          </a>
        </Fragment>
      ))}
    </nav>
  );
}
