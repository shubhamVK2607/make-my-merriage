// Route layer of the auth module: connects /api/auth addresses and middleware to controller functions.
import { Router } from 'express';
import { loginSchema, signupSchema } from '@mmm/shared';
import type { RateLimiters } from '../../middleware/rateLimit.js';
import { requireAuth } from '../../middleware/requireAuth.js';
import { validate } from '../../middleware/validate.js';
import * as auth from './auth.controller.js';

export function createAuthRouter(limiters: RateLimiters): Router {
  const router = Router();
  router.post('/signup', limiters.signup, validate(signupSchema), auth.signup);
  // The login limiter runs after validation, because it needs the cleaned (lowercase) email.
  router.post('/login', validate(loginSchema), limiters.login, auth.login);
  router.post('/logout', requireAuth, auth.logout);
  router.get('/me', requireAuth, auth.me);
  return router;
}
