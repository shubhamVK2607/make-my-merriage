// Promise helpers around express-session, so controllers can simply `await` them.
import type { Request, Response } from 'express';
import { AUTH } from '@mmm/shared';
import { env } from '../config/env.js';
import { sessionCookieOptions } from '../config/session.js';

/** Logs this browser in: a brand-new session ID (the old one stops working), then saves who it is. */
export async function startSession(
  req: Request,
  user: { id: string; sessionVersion: number },
): Promise<void> {
  await new Promise<void>((resolve, reject) =>
    req.session.regenerate((err: unknown) => (err ? reject(err) : resolve())),
  );
  req.session.userId = user.id;
  req.session.sessionVersion = user.sessionVersion;
  await new Promise<void>((resolve, reject) =>
    req.session.save((err: unknown) => (err ? reject(err) : resolve())),
  );
}

/** Logs this browser out: deletes the session record and tells the browser to drop the cookie. */
export async function endSession(req: Request, res: Response): Promise<void> {
  await new Promise<void>((resolve, reject) =>
    req.session.destroy((err: unknown) => (err ? reject(err) : resolve())),
  );
  // The browser only drops the cookie when these settings match the ones it was set with.
  const { httpOnly, sameSite, secure, path } = sessionCookieOptions(env.NODE_ENV);
  res.clearCookie(AUTH.sessionCookieName, { httpOnly, sameSite, secure, path });
}
