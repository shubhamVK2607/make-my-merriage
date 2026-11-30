// The Log in form and all its states from the Stitch frames: field errors, wrong email or password,
// too many attempts (with a countdown), sending, session ended and server error (plan auth.md 2.1).
// Typed values are never cleared by an error.
import { useCallback, useEffect, useState, type ChangeEvent } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, RATE_LIMITS } from '@mmm/shared';
import { Clock, Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import { Alert } from '@/components/Alert';
import { PasswordField } from '@/components/PasswordField';
import { Spinner } from '@/components/Spinner';
import { TextField } from '@/components/TextField';
import { SIGNUP_PATH } from '@/features/landing/links';
import { ApiError } from '@/lib/apiFetch';
import { useLogin } from '../hooks/useLogin';
import { safeNext } from '../safeNext';
import { RetryCountdown } from './RetryCountdown';

type Banner = 'sessionEnded' | 'invalidCredentials' | 'rateLimited' | 'serverError';

const FORGOT_NOTE_ID = 'login-forgot-note';

/** How long to wait before filling a status area that appeared with the page (milliseconds). */
const STATUS_DELAY_MS = 100;

/** When the wait ends, and the wait in whole minutes for the banner. */
function retryWindow(seconds: number) {
  return { until: Date.now() + seconds * 1000, minutes: Math.ceil(seconds / 60) };
}

interface LoginFormProps {
  /** The email typed so far (kept when switching to Sign up and back). */
  email: string;
  onEmailChange: (email: string) => void;
  /** Show the grey "Your session has ended" banner (set by the login guard). */
  sessionEnded: boolean;
  /** Where to go after log in, from `?next=`. Checked by safeNext. */
  next: string | null;
}

export function LoginForm({ email, onEmailChange, sessionEnded, next }: LoginFormProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const login = useLogin();
  const [banner, setBanner] = useState<Banner | null>(null);
  const [retry, setRetry] = useState<{ until: number; minutes: number } | null>(null);
  const [forgotOpen, setForgotOpen] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email, password: '' },
  });

  // The "session ended" note is filled in just after the page appears, into a status area that is
  // already there, so screen readers read it out. The short wait lets them notice the area first.
  useEffect(() => {
    if (!sessionEnded) return;
    const timer = setTimeout(() => setBanner('sessionEnded'), STATUS_DELAY_MS);
    return () => clearTimeout(timer);
  }, [sessionEnded]);

  // Editing a field hides the banner. "Too many attempts" stays until the countdown ends.
  const hideBanner = () => setBanner((b) => (b === 'rateLimited' ? b : null));

  const endRetry = useCallback(() => {
    setRetry(null);
    setBanner((b) => (b === 'rateLimited' ? null : b));
  }, []);

  function showError(err: unknown) {
    if (!(err instanceof ApiError)) return setBanner('serverError');

    if (err.code === 'INVALID_CREDENTIALS') return setBanner('invalidCredentials');

    if (err.code === 'RATE_LIMITED') {
      setRetry(retryWindow(err.retryAfterSeconds ?? RATE_LIMITS.login.windowMinutes * 60));
      return setBanner('rateLimited');
    }

    // The browser checks the same schema first, so this is rare. Show the server's field messages.
    if (err.code === 'VALIDATION_ERROR' && Array.isArray(err.details)) {
      const fieldIssues = err.details.filter((i) => i.field === 'email' || i.field === 'password');
      for (const issue of fieldIssues) {
        setError(issue.field as 'email' | 'password', { message: issue.message });
      }
      if (fieldIssues.length > 0) return;
    }

    setBanner('serverError');
  }

  const onSubmit = handleSubmit(async (values) => {
    hideBanner();
    try {
      await login.mutateAsync(values);
      await navigate(safeNext(next), { replace: true });
    } catch (err) {
      showError(err);
      // The Log in button was disabled while sending, so a keyboard user who pressed it has lost their
      // place. Put them back in the form (only when focus was lost, so Enter in a field stays there).
      const active = document.activeElement;
      if (!active || active === document.body || (active as HTMLButtonElement).disabled) {
        setFocus('email');
      }
    }
  });

  const busy = isSubmitting;
  const locked = retry !== null;
  const wrongLogin = banner === 'invalidCredentials';

  return (
    <form
      noValidate
      aria-busy={busy}
      onSubmit={(e) => void onSubmit(e)}
      className="flex flex-col gap-4"
    >
      {/* Always on the page so screen readers notice when the note appears. While empty, the
          negative margin cancels the form's gap so it takes no space. */}
      <div role="status" className="empty:-mb-4">
        {banner === 'sessionEnded' && <Alert tone="info">{t('auth.login.sessionEnded')}</Alert>}
      </div>
      {banner === 'invalidCredentials' && (
        <Alert tone="error">{t('auth.login.invalidCredentials')}</Alert>
      )}
      {banner === 'rateLimited' && retry && (
        <Alert tone="error">{t('auth.login.rateLimited', { count: retry.minutes })}</Alert>
      )}
      {banner === 'serverError' && <Alert tone="error">{t('auth.errors.server')}</Alert>}

      <TextField
        id="login-email"
        label={t('auth.fields.email')}
        icon={Mail}
        type="email"
        autoComplete="email"
        inputMode="email"
        placeholder={t('auth.fields.emailPlaceholder')}
        readOnly={busy}
        invalid={wrongLogin}
        error={errors.email?.message && t(errors.email.message)}
        {...register('email', {
          onChange: (e: ChangeEvent<HTMLInputElement>) => {
            onEmailChange(e.target.value);
            hideBanner();
          },
        })}
      />

      <PasswordField
        id="login-password"
        label={t('auth.fields.password')}
        autoComplete="current-password"
        placeholder={t('auth.fields.passwordPlaceholder')}
        readOnly={busy}
        invalid={wrongLogin}
        error={errors.password?.message && t(errors.password.message)}
        labelAction={
          <button
            type="button"
            onClick={() => setForgotOpen((open) => !open)}
            aria-expanded={forgotOpen}
            aria-controls={FORGOT_NOTE_ID}
            className="cursor-pointer rounded text-sm font-medium text-burgundy hover:underline focus-visible:outline-2 focus-visible:outline-burgundy"
          >
            {t('auth.login.forgot')}
          </button>
        }
        below={
          // Always on the page (empty until opened) so screen readers read the note when it appears.
          <div id={FORGOT_NOTE_ID} role="status">
            {forgotOpen && (
              <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-ink-secondary">
                <Clock aria-hidden="true" className="size-4 shrink-0" />
                <span>{t('auth.login.forgotSoon')}</span>
              </p>
            )}
          </div>
        }
        {...register('password', { onChange: hideBanner })}
      />

      <button
        type="submit"
        disabled={busy || locked}
        className={`mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-burgundy text-base font-medium text-white shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy enabled:cursor-pointer enabled:hover:bg-burgundy-dark disabled:cursor-not-allowed ${
          busy ? 'opacity-75' : locked ? 'opacity-50' : ''
        }`}
      >
        {busy && <Spinner />}
        <span>{t(busy ? 'auth.login.submitting' : 'auth.login.submit')}</span>
      </button>

      {retry && <RetryCountdown until={retry.until} onDone={endRetry} />}

      <p className="mt-3 text-center text-sm text-ink-secondary">
        {t('auth.login.newHere')}{' '}
        <Link
          to={SIGNUP_PATH}
          state={{ email }}
          className="ml-1 font-medium text-burgundy hover:underline"
        >
          {t('auth.login.createAccount')}
        </Link>
      </p>
    </form>
  );
}
