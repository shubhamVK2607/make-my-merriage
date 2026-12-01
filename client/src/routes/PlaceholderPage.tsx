// A stand-in page that only shows its name and address. Each route uses it until its real screen is built.
// `embedded`: shown inside the app shell, which already provides <main>, so only the card is drawn.
// `account`: the /app/setup page has no shell yet, so it shows who is logged in and a Log out button (temporary).
import { useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import { AccountBar } from '@/features/auth/components/AccountBar';

export function PlaceholderPage({
  nameKey,
  account = false,
  embedded = false,
}: {
  nameKey: string;
  account?: boolean;
  embedded?: boolean;
}) {
  const { t } = useTranslation();
  const { pathname } = useLocation();

  const card = (
    <div className="rounded-lg border border-card-border bg-white p-6">
      <h1 className="font-display text-3xl text-burgundy">{t(nameKey)}</h1>
      <p className="mt-2 font-mono text-sm text-ink-secondary">{pathname}</p>
      <p className="mt-4 text-ink">{t('placeholder.note')}</p>
    </div>
  );

  if (embedded) return card;

  return (
    <main className="mx-auto max-w-3xl p-4 tablet:p-8">
      <p className="text-sm text-ink-secondary">{t('app.name')}</p>
      {account && (
        <div className="mt-4">
          <AccountBar />
        </div>
      )}
      <div className="mt-4">{card}</div>
    </main>
  );
}
