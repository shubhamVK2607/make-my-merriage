// Login and sign up limits (API document 2.7 and 15). Counts are kept in memory, so they reset
// when the server restarts. createRateLimiters() is called inside createApp(), so every app
// (and every test) starts with clean counts.
import type { Request } from 'express';
import { ipKeyGenerator, rateLimit, type RateLimitInfo } from 'express-rate-limit';
import { RATE_LIMITS } from '@mmm/shared';
import { AppError } from '../lib/errors.js';

type Limit = { max: number; windowMinutes: number };

function limiter(
  limit: Limit,
  message: string,
  options: { key?: (req: Request) => string; failedOnly?: boolean } = {},
) {
  return rateLimit({
    windowMs: limit.windowMinutes * 60 * 1000,
    limit: limit.max,
    // RateLimit-Limit, RateLimit-Remaining and RateLimit-Reset headers.
    standardHeaders: 'draft-6',
    legacyHeaders: false,
    skipSuccessfulRequests: options.failedOnly ?? false,
    ...(options.key ? { keyGenerator: options.key } : {}),
    handler: (req, res, next) => {
      const info = (req as Request & { rateLimit?: RateLimitInfo }).rateLimit;
      const resetTime = info?.resetTime?.getTime() ?? Date.now() + limit.windowMinutes * 60_000;
      const retryAfterSeconds = Math.max(1, Math.ceil((resetTime - Date.now()) / 1000));
      res.setHeader('Retry-After', String(retryAfterSeconds));
      next(new AppError('RATE_LIMITED', message, { retryAfterSeconds }));
    },
  });
}

export function createRateLimiters() {
  return {
    /** 5 failed logins per 15 minutes for one IP and email together. Runs after validation. */
    login: limiter(RATE_LIMITS.login, 'Too many failed logins. Please wait and try again.', {
      key: (req) => `${ipKeyGenerator(req.ip ?? '')}|${String(req.body?.email ?? '')}`,
      failedOnly: true,
    }),
    /** 10 sign ups per hour for one IP. */
    signup: limiter(RATE_LIMITS.signup, 'Too many sign ups. Please wait and try again.'),
  };
}

export type RateLimiters = ReturnType<typeof createRateLimiters>;
