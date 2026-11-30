// Controller layer of the auth module: reads the request, calls one service function, sends the answer.
// No try/catch: errors go to the error handler.
import type { Request, RequestHandler } from 'express';
import type { loginSchema, signupSchema } from '@mmm/shared';
import type { z } from 'zod';
import { endSession, startSession } from '../../lib/session.js';
import * as authService from './auth.service.js';

/** requireAuth runs first on these routes, so the user is always there. */
function currentUser(req: Request): authService.SessionUser {
  if (!req.user) throw new Error('requireAuth must run before this controller');
  return req.user;
}

export const signup: RequestHandler = async (req, res) => {
  const { user, me } = await authService.signup(req.body as z.output<typeof signupSchema>);
  await startSession(req, user);
  res.status(201).json(me);
};

export const login: RequestHandler = async (req, res) => {
  const { user, me } = await authService.login(req.body as z.output<typeof loginSchema>);
  await startSession(req, user);
  res.json(me);
};

export const logout: RequestHandler = async (req, res) => {
  await endSession(req, res);
  res.status(204).end();
};

export const me: RequestHandler = (req, res) => {
  res.json(authService.buildMe(currentUser(req), req.wedding));
};
