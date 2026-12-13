// The only place that reads process.env. Every setting is checked with Zod at startup,
// and the server stops with a clear list if one is missing or wrong (architecture document 4 and 17.3).
import { z } from 'zod';

/** An empty value in .env (for example `PORT=`) counts as "not set". */
const blankToUndefined = (value: unknown) =>
  typeof value === 'string' && value.trim() === '' ? undefined : value;

const optionalText = z.preprocess(blankToUndefined, z.string().trim().optional());
const optionalUrl = z.preprocess(blankToUndefined, z.url().optional());
const wholeNumber = (fallback: number) =>
  z.preprocess(blankToUndefined, z.coerce.number().int().positive().default(fallback));

export const envSchema = z.object({
  // Required now
  NODE_ENV: z.preprocess(
    blankToUndefined,
    z.enum(['development', 'test', 'production']).default('development'),
  ),
  PORT: wholeNumber(3000),
  MONGODB_URI: z.preprocess(
    blankToUndefined,
    z.string({ error: 'is required' }).trim().min(1, 'is required'),
  ),
  // Signs the session cookie (architecture document 7.1).
  SESSION_SECRET: z.preprocess(
    blankToUndefined,
    z.string({ error: 'is required' }).trim().min(32, 'must be at least 32 characters long'),
  ),
  // The site address. Changing requests are allowed only from this origin (API document 2.2).
  BASE_URL: z.preprocess(
    blankToUndefined,
    z.url({ error: 'must be a full address, for example http://localhost:5173' }),
  ),

  // Optional until their feature is built (then made required). See docs/decisions.md.
  BASE_DOMAIN: optionalText,
  JOB_SECRET: optionalText,
  RESEND_API_KEY: optionalText,
  EMAIL_FROM: optionalText,
  EMAIL_DAILY_CAP: wholeNumber(100),
  RESEND_WEBHOOK_SECRET: optionalText,
  R2_ACCOUNT_ID: optionalText,
  R2_ACCESS_KEY_ID: optionalText,
  R2_SECRET_ACCESS_KEY: optionalText,
  R2_BUCKET: optionalText,
  R2_PUBLIC_ORIGIN: optionalUrl,
  PHOTO_LIMIT_PER_WEDDING: wholeNumber(1000),
  PHOTO_DAILY_LIMIT_PER_DEVICE: wholeNumber(100),
  SENTRY_DSN: optionalUrl,
  // Google Maps Embed API key for the event map. Public by design (the browser needs it), restricted by website in
  // Google Cloud. Empty means no map: the Venue card keeps its picture. Only letters, numbers, - and _ are allowed,
  // so a pasted quote or space is caught at startup. The message never repeats the value.
  GOOGLE_MAPS_EMBED_KEY: z.preprocess(
    blankToUndefined,
    z
      .string()
      .trim()
      .regex(/^[A-Za-z0-9_-]+$/, 'must contain only letters, numbers, - and _')
      .optional(),
  ),
});

export type Env = z.infer<typeof envSchema>;

function loadEnv(): Env {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    const problems = result.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    // The logger is not ready yet (it needs these settings), so print directly.
    console.error(
      `\nThe server cannot start because some settings are missing or wrong:\n${problems}\n` +
        `Check your .env file (copy .env.example if you do not have one).\n`,
    );
    process.exit(1);
  }
  return result.data;
}

export const env = loadEnv();
