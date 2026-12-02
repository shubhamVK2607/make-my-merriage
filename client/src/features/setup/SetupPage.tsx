// Wedding setup at /app/setup (plan setup.md section 2): three steps in one form, kept in page memory
// (answer 6). Step 1 checks only its own fields; step 2 needs an address the server says is free
// (answer 4); step 3 creates the wedding and handles every answer from the server (plan 2.5).
import { useEffect, useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { createWeddingSchema, DEFAULT_THEME, makeSlug, type Theme } from '@mmm/shared';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { FormProvider, useForm, useWatch, type Resolver } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/Alert';
import { Spinner } from '@/components/Spinner';
import { useMe } from '@/features/auth/hooks/useMe';
import { useCreateWedding } from '@/features/wedding/hooks/useCreateWedding';
import { slugCheckKey, useSlugCheck } from '@/features/wedding/hooks/useSlugCheck';
import { ApiError } from '@/lib/apiFetch';
import { ME_QUERY_KEY } from '@/lib/queryClient';
import { GlanceCard } from './components/GlanceCard';
import { SetupLayout } from './components/SetupLayout';
import { StepAddress } from './components/StepAddress';
import { StepLook } from './components/StepLook';
import { StepProgress } from './components/StepProgress';
import { StepWedding } from './components/StepWedding';
import {
  backButton,
  primaryButton,
  STEP_FIELDS,
  stepOfField,
  type SetupField,
  type SetupValues,
} from './setupForm';
import type { SetupStep } from './setupSteps';
import { slugStatus, splitAddress, withoutScheme } from './slugStatus';

const STEP_TEXT = {
  1: { title: 'weddingSetup.wedding.title', subtitle: 'weddingSetup.wedding.subtitle' },
  2: { title: 'weddingSetup.address.title', subtitle: 'weddingSetup.address.subtitle' },
  3: { title: 'weddingSetup.look.title', subtitle: 'weddingSetup.look.subtitle' },
} as const;

export function SetupPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { data: me } = useMe();
  const create = useCreateWedding();

  const [step, setStep] = useState<SetupStep>(1);
  const [slug, setSlug] = useState('');
  /** True once the person typed the address (or picked a suggestion): it is no longer made for them. */
  const [slugByHand, setSlugByHand] = useState(false);
  const [theme, setTheme] = useState<Theme>(DEFAULT_THEME);
  const [serverError, setServerError] = useState(false);
  /** The address form (`https://` + slug + `.makemymarriage.com`), once the server has told us. */
  const [addressForm, setAddressForm] = useState<{ prefix: string; suffix: string }>();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  const form = useForm<SetupValues>({
    // The shared schema checks the whole create request; each step only asks about its own fields.
    resolver: zodResolver(createWeddingSchema) as unknown as Resolver<SetupValues>,
    defaultValues: {
      brideName: '',
      groomName: '',
      date: '',
      city: '',
      replyToEmail: me?.user.email ?? '',
      welcomeMessage: '',
    },
  });
  const { trigger, getValues, setError, handleSubmit } = form;

  const check = useSlugCheck(slug, step >= 2);
  const status = slugStatus(slug, check);
  const checkAnswer = check.data;

  // Remember the address form from the first answer, so the field and the glance card keep showing it
  // while later checks run. Set while drawing (not in an effect), as React advises for derived state.
  if (checkAnswer && !addressForm) {
    setAddressForm(splitAddress(checkAnswer.websiteUrl, checkAnswer.slug));
  }

  // Each new step starts at its heading, so keyboard and screen reader users know where they are.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  const busy = create.isPending;
  const values = useWatch({ control: form.control });
  const fallbackForm = { prefix: `${window.location.origin}/`, suffix: '' };
  const { prefix, suffix } = addressForm ?? fallbackForm;
  const displayAddress = withoutScheme(`${prefix}${slug}${suffix}`);

  function changeSlug(next: string) {
    setSlug(next);
    setSlugByHand(true);
  }

  async function continueFromWedding() {
    if (!(await trigger([...STEP_FIELDS[1]], { shouldFocus: true }))) return;
    if (!slugByHand) {
      const { brideName, groomName, date } = getValues();
      setSlug(makeSlug(brideName, groomName, date));
    }
    setStep(2);
  }

  async function continueFromAddress() {
    if (status !== 'available') return;
    if (!(await trigger([...STEP_FIELDS[2]], { shouldFocus: true }))) return;
    setStep(3);
  }

  /** Put the server's view of the address into the check cache, so step 2 shows it at once. */
  function showSlugProblem(reason: 'taken' | 'reserved', suggestions?: string[]) {
    queryClient.setQueryData(slugCheckKey(slug), {
      slug,
      available: false,
      reason,
      suggestions,
      websiteUrl: `${prefix}${slug}${suffix}`,
    });
    setStep(2);
  }

  function showCreateError(err: unknown) {
    if (!(err instanceof ApiError)) return setServerError(true);
    switch (err.code) {
      case 'SLUG_TAKEN': {
        const details = err.details as { suggestions?: unknown } | undefined;
        const suggestions = Array.isArray(details?.suggestions)
          ? details.suggestions.filter((s): s is string => typeof s === 'string')
          : [];
        return showSlugProblem('taken', suggestions);
      }
      case 'SLUG_RESERVED':
        return showSlugProblem('reserved');
      case 'ALREADY_HAS_WEDDING':
        // Made in another tab: once "who is logged in" has the wedding, the guard moves the user to /app.
        return void queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY });
      case 'NOT_LOGGED_IN':
        // The query client marks the user as logged out, and the login guard takes over.
        return;
      case 'VALIDATION_ERROR': {
        const issues = Array.isArray(err.details) ? err.details : [];
        const steps = issues
          .map((issue) => stepOfField(issue.field))
          .filter((s): s is SetupStep => s !== undefined);
        if (steps.length === 0) return setServerError(true);
        for (const issue of issues) {
          if (issue.field in form.getValues()) {
            setError(issue.field as SetupField, { message: issue.message });
          }
        }
        return setStep(Math.min(...steps) as SetupStep);
      }
      default:
        return setServerError(true);
    }
  }

  const onCreate = handleSubmit(
    async (parsed) => {
      if (busy) return;
      setServerError(false);
      try {
        await create.mutateAsync({ ...parsed, slug, theme });
      } catch (err) {
        showCreateError(err);
      }
    },
    // Rare: an earlier step's value is no longer valid. Go to the first step with a problem.
    (fieldErrors) => {
      const first = ([1, 2, 3] as const).find((s) =>
        STEP_FIELDS[s].some((field) => fieldErrors[field]),
      );
      if (first) setStep(first);
    },
  );

  function onPrimary() {
    if (step === 1) return void continueFromWedding();
    if (step === 2) return void continueFromAddress();
    return void onCreate();
  }

  const primaryDisabled = busy || (step === 2 && status !== 'available');
  const primaryText =
    step === 3
      ? t(busy ? 'weddingSetup.actions.creating' : 'weddingSetup.actions.create')
      : t('weddingSetup.actions.continue');

  return (
    <SetupLayout
      step={step}
      glance={
        <GlanceCard
          brideName={values.brideName ?? ''}
          groomName={values.groomName ?? ''}
          date={values.date ?? ''}
          city={values.city ?? ''}
          address={step >= 2 && addressForm ? displayAddress : undefined}
          addressTaken={status === 'taken'}
        />
      }
    >
      <StepProgress current={step} />

      {serverError && (
        <div className="mb-4">
          <Alert tone="error">{t('auth.errors.server')}</Alert>
        </div>
      )}

      <h1
        ref={headingRef}
        tabIndex={-1}
        className="text-[28px] leading-[34px] font-semibold tracking-tight text-ink focus:outline-hidden"
      >
        {t(STEP_TEXT[step].title)}
      </h1>
      <p className="mt-1 mb-6 text-[15px] leading-[22px] text-ink-secondary">
        {t(STEP_TEXT[step].subtitle)}
      </p>

      <FormProvider {...form}>
        <form
          noValidate
          aria-busy={busy}
          onSubmit={(event) => {
            event.preventDefault();
            onPrimary();
          }}
        >
          {step === 1 && <StepWedding />}
          {step === 2 && (
            <StepAddress
              slug={slug}
              onSlugChange={changeSlug}
              status={status}
              suggestions={checkAnswer?.suggestions ?? []}
              onRetry={() => void check.refetch()}
              prefix={prefix}
              suffix={suffix}
              displayAddress={displayAddress}
            />
          )}
          {step === 3 && <StepLook theme={theme} onThemeChange={setTheme} busy={busy} />}

          <div
            className={`mt-8 flex items-center gap-4 ${step === 1 ? 'justify-end' : 'justify-between'}`}
          >
            {step > 1 && (
              <button
                type="button"
                disabled={busy}
                onClick={() => setStep((step - 1) as SetupStep)}
                className={backButton}
              >
                <ArrowLeft aria-hidden="true" className="size-4" />
                <span>{t('weddingSetup.actions.back')}</span>
              </button>
            )}
            <button
              type="submit"
              disabled={primaryDisabled}
              className={`${primaryButton} ${busy ? 'opacity-75' : primaryDisabled ? 'opacity-50' : ''}`}
            >
              {busy && <Spinner />}
              <span>{primaryText}</span>
              {!busy && <ArrowRight aria-hidden="true" className="size-[18px]" />}
            </button>
          </div>
        </form>
      </FormProvider>
    </SetupLayout>
  );
}
