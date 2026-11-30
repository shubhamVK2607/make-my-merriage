// Lets a request through only for a logged-in user. Puts `req.user` and `req.wedding` on the request.
// Otherwise it answers 401 NOT_LOGGED_IN, and a session that no longer counts is deleted.
import type { RequestHandler } from 'express';
import type { Me } from '@mmm/shared';
import { AppError } from '../lib/errors.js';
import { endSession } from '../lib/session.js';
import { getSessionUser, type SessionUser } from '../modules/auth/auth.service.js';

declare module 'express-serve-static-core' {
  interface Request {
    /** Set by requireAuth. */
    user?: SessionUser;
    /** Set by requireAuth. Missing while the user has no wedding. */
    wedding?: Me['wedding'];
  }
}

export const requireAuth: RequestHandler = async (req, res, next) => {
  const { userId, sessionVersion } = req.session;
  const found = userId ? await getSessionUser(userId, sessionVersion) : undefined;
  if (!found) {
    if (userId) await endSession(req, res);
    throw new AppError('NOT_LOGGED_IN', 'Please log in.');
  }
  req.user = found.user;
  req.wedding = found.wedding;
  next();
};
