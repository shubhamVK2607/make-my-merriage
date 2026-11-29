// Answers 404 NOT_FOUND for any address no route handled.
import type { RequestHandler } from 'express';
import { AppError } from '../lib/errors.js';

export const notFound: RequestHandler = (_req, _res, next) => {
  next(new AppError('NOT_FOUND', 'This address does not exist.'));
};
