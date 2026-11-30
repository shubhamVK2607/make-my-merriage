// Refuses changing requests (POST, PUT, PATCH, DELETE) that do not come from our own site
// (API document 2.2). Browsers always send the Origin header on these requests, so a missing
// Origin is refused too. GET requests are never checked.
import type { RequestHandler } from 'express';
import { env } from '../config/env.js';
import { AppError } from '../lib/errors.js';

const CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export function originCheck(baseUrl: string = env.BASE_URL): RequestHandler {
  const allowedOrigin = new URL(baseUrl).origin;
  return (req, _res, next) => {
    if (!CHANGING_METHODS.has(req.method) || req.get('origin') === allowedOrigin) {
      next();
      return;
    }
    next(new AppError('ORIGIN_NOT_ALLOWED', 'This request did not come from this site.'));
  };
}
