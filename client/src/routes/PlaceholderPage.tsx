// A stand-in page that only shows its name and address. Each route uses it until its real screen is built.
import { useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';

export function PlaceholderPage({ nameKey }: { nameKey: string }) {
  const { t } = useTranslation();
  const { pathname } = useLocation();

  return (
    <main className="mx-auto max-w-3xl p-4 tablet:p-8">
      <p className="text-sm text-ink-secondary">{t('app.name')}</p>
      <div className="mt-4 rounded-lg border border-card-border bg-white p-6">
        <h1 className="font-display text-3xl text-burgundy">{t(nameKey)}</h1>
        <p className="mt-2 font-mono text-sm text-ink-secondary">{pathname}</p>
        <p className="mt-4 text-ink">{t('placeholder.note')}</p>
      </div>
    </main>
  );
}
