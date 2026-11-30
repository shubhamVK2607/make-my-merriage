// What a guard shows while it asks the server who is logged in, or when that question failed.
import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/Alert';
import { Spinner } from '@/components/Spinner';

export function LoadingScreen() {
  const { t } = useTranslation();
  return (
    <div role="status" className="flex min-h-dvh items-center justify-center text-burgundy">
      <Spinner className="size-8" />
      <span className="sr-only">{t('auth.guard.loading')}</span>
    </div>
  );
}

export function ErrorScreen({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-5">
      <div className="w-full max-w-[400px]">
        <Alert tone="error">{t('auth.errors.server')}</Alert>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="h-12 cursor-pointer rounded-[10px] bg-burgundy px-6 text-base font-medium text-white shadow-sm transition-colors hover:bg-burgundy-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy"
      >
        {t('auth.guard.retry')}
      </button>
    </div>
  );
}
