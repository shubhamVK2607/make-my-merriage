// Lets a request through only for a member: a logged-in user who belongs to a wedding, as owner or organizer
// (API document 2.2, "Member"). Runs after requireAuth, which puts `req.wedding` on the request.
// A user with no wedding has no role in any wedding, so the answer is 403 NOT_ALLOWED (plan events.md, decisions).
import type { RequestHandler } from 'express';
import { AppError } from '../lib/errors.js';

export const requireWedding: RequestHandler = (req, _res, next) => {
  if (!req.wedding) throw new AppError('NOT_ALLOWED', 'Create your wedding first.');
  next();
};
