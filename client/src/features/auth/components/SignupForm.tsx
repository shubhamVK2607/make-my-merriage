// The Sign up form and all its states from the Stitch frames: field errors, weak password, email
// already used, too many attempts, sending and server error (plan auth.md 2.1).
// Typed values are never cleared by an error. After sign up the user goes to /app/setup.
import { useCallback, useEffect, useState, type ChangeEvent } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { RATE_LIMITS, signupSchema } from '@mmm/shared';
import { ArrowRight, Mail, User } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import { Alert } from '@/components/Alert';
import { PasswordField } from '@/components/PasswordField';
import { Spinner } from '@/components/Spinner';
import { TextField } from '@/components/TextField';
import { LOGIN_PATH } from '@/features/landing/links';
import { ApiError } from '@/lib/apiFetch';
import { useSignup } from '../hooks/useSignup';
import { retryWindow, type RetryWindow } from '../retryWindow';
import { SETUP_PATH } from '../safeNext';
import { PasswordStrength } from './PasswordStrength';

type Banner = 'rateLimited' | 'serverError';
type Field = 'name' | 'email' | 'password';

const FIELDS: readonly string[] = ['name', 'email', 'password'] satisfies Field[];

interface SignupFormProps {
  /** The email typed so far (kept when switching to Log in and back). */
  email: string;
  onEmailChange: (email: string) => void;
}

export function SignupForm({ email, onEmailChange }: SignupFormProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const signup = useSignup();
  const [banner, setBanner] = useState<Banner | null>(null);
  const [retry, setRetry] = useState<RetryWindow | null>(null);
  const [emailTaken, setEmailTaken] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors, isSubmitting, isSubmitted },
  } = useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: '', email, password: '' },
  });
  const password = useWatch({ control, name: 'password' });

  // Editing a field hides the banner. "Too many attempts" stays until the wait is over.
  const hideBanner = () => setBanner((b) => (b === 'rateLimited' ? b : null));

  const endRetry = useCallback(() => {
    setRetry(null);
    setBanner((b) => (b === 'rateLimited' ? null : b));
  }, []);

  // The button works again when the wait from Retry-After is over.
  useEffect(() => {
    if (!retry) return;
    const timer = setTimeout(endRetry, Math.max(0, retry.until - Date.now()));
    return () => clearTimeout(timer);
  }, [retry, endRetry]);

  function showError(err: unknown) {
    if (!(err instanceof ApiError)) return setBanner('serverError');

    if (err.code === 'EMAIL_EXISTS') return setEmailTaken(true);

    if (err.code === 'RATE_LIMITED') {
      setRetry(retryWindow(err.retryAfterSeconds ?? RATE_LIMITS.signup.windowMinutes * 60));
      return setBanner('rateLimited');
    }

    // The browser checks the same schema first, so this is rare. Show the server's field messages.
    if (err.code === 'VALIDATION_ERROR' && Array.isArray(err.details)) {
      const fieldIssues = err.details.filter((i) => FIELDS.includes(i.field));
      for (const issue of fieldIssues) {
        setError(issue.field as Field, { message: issue.message });
      }
      if (fieldIssues.length > 0) return;
    }

    setBanner('serverError');
  }

  const onSubmit = handleSubmit(async (values) => {
    hideBanner();
    setEmailTaken(false);
    try {
      await signup.mutateAsync(values);
      await navigate(SETUP_PATH, { replace: true });
    } catch (err) {
      showError(err);
      // The button was disabled while sending, so a keyboard user who pressed it has lost their
      // place. Put them back in the form (only when focus was lost).
      const active = document.activeElement;
      if (!active || active === document.body || (active as HTMLButtonElement).disabled) {
        setFocus(err instanceof ApiError && err.code === 'EMAIL_EXISTS' ? 'email' : 'name');
      }
    }
  });

  const busy = isSubmitting;
  const locked = retry !== null;

  const emailError = errors.email?.message ? (
    t(errors.email.message)
  ) : emailTaken ? (
    <>
      {t('auth.signup.emailExists')}{' '}
      <Link
        to={LOGIN_PATH}
        state={{ email }}
        className="font-semibold text-burgundy hover:underline"
      >
        {t('auth.signup.loginInstead')}
      </Link>
    </>
  ) : undefined;

  return (
    <form
      noValidate
      aria-busy={busy}
      onSubmit={(e) => void onSubmit(e)}
      className="flex flex-col gap-4"
    >
      {banner === 'rateLimited' && retry && (
        <Alert tone="error">
          {retry.minutes >= 60
            ? t('auth.signup.rateLimitedHour')
            : t('auth.signup.rateLimited', { count: retry.minutes })}
        </Alert>
      )}
      {banner === 'serverError' && <Alert tone="error">{t('auth.errors.server')}</Alert>}

      <TextField
        id="signup-name"
        label={t('auth.fields.name')}
        icon={User}
        type="text"
        autoComplete="name"
        placeholder={t('auth.fields.namePlaceholder')}
        readOnly={busy}
        error={errors.name?.message && t(errors.name.message)}
        {...register('name', { onChange: hideBanner })}
      />

      <TextField
        id="signup-email"
        label={t('auth.fields.email')}
        icon={Mail}
        type="email"
        autoComplete="email"
        inputMode="email"
        placeholder={t('auth.fields.emailPlaceholder')}
        readOnly={busy}
        error={emailError}
        {...register('email', {
          onChange: (e: ChangeEvent<HTMLInputElement>) => {
            onEmailChange(e.target.value);
            setEmailTaken(false);
            hideBanner();
          },
        })}
      />

      <PasswordField
        id="signup-password"
        label={t('auth.fields.password')}
        autoComplete="new-password"
        placeholder={t('auth.fields.passwordPlaceholder')}
        readOnly={busy}
        error={errors.password?.message && t(errors.password.message)}
        below={<PasswordStrength password={password} refused={isSubmitted} />}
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
        <span>{t(busy ? 'auth.signup.submitting' : 'auth.signup.submit')}</span>
        {!busy && <ArrowRight aria-hidden="true" className="size-[18px]" />}
      </button>

      <p className="mt-3 text-center text-sm text-ink-secondary">
        {t('auth.signup.haveAccount')}{' '}
        <Link
          to={LOGIN_PATH}
          state={{ email }}
          className="ml-1 font-medium text-burgundy hover:underline"
        >
          {t('auth.signup.logIn')}
        </Link>
      </p>
    </form>
  );
}
