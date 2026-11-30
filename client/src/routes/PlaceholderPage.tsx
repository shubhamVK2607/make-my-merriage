// A stand-in page that only shows its name and address. Each route uses it until its real screen is built.
// On logged-in /app pages it also shows who is logged in and a Log out button (temporary).
import { useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import { AccountBar } from '@/features/auth/components/AccountBar';

export function PlaceholderPage({
  nameKey,
  account = false,
}: {
  nameKey: string;
  account?: boolean;
}) {
  const { t } = useTranslation();
  const { pathname } = useLocation();

  return (
    <main className="mx-auto max-w-3xl p-4 tablet:p-8">
      <p className="text-sm text-ink-secondary">{t('app.name')}</p>
      {account && (
        <div className="mt-4">
          <AccountBar />
        </div>
      )}
      <div className="mt-4 rounded-lg border border-card-border bg-white p-6">
        <h1 className="font-display text-3xl text-burgundy">{t(nameKey)}</h1>
        <p className="mt-2 font-mono text-sm text-ink-secondary">{pathname}</p>
        <p className="mt-4 text-ink">{t('placeholder.note')}</p>
      </div>
    </main>
  );
}
