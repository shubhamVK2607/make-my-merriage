// Controller layer of the weddings module: reads the request, calls one service function, sends the answer.
// No try/catch: errors go to the error handler. The wedding always comes from the login (req.wedding).
import type { Request, RequestHandler } from 'express';
import type { createWeddingSchema, slugCheckQuerySchema } from '@mmm/shared';
import type { z } from 'zod';
import type { SessionUser } from '../auth/auth.service.js';
import * as weddingsService from './weddings.service.js';

/** requireAuth runs first on these routes, so the user is always there. */
function currentUser(req: Request): SessionUser {
  if (!req.user) throw new Error('requireAuth must run before this controller');
  return req.user;
}

export const create: RequestHandler = async (req, res) => {
  const wedding = await weddingsService.createWedding(
    currentUser(req),
    req.wedding,
    req.body as z.output<typeof createWeddingSchema>,
  );
  res.status(201).json(wedding);
};

export const get: RequestHandler = async (req, res) => {
  res.json(await weddingsService.getWedding(req.wedding?.id));
};

export const slugCheck: RequestHandler = async (req, res) => {
  const { slug } = req.validQuery as z.output<typeof slugCheckQuerySchema>;
  res.json(await weddingsService.checkSlug(slug));
};
