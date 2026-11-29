// Turns every error into the standard error answer (API document 3.1). Stack traces and
// database details are logged with the request ID, never sent to the browser.
import type { ErrorRequestHandler } from 'express';
import type { ApiErrorBody, ErrorCode } from '@mmm/shared';
import { ERROR_STATUS } from '@mmm/shared';
import { ZodError } from 'zod';
import { AppError } from '../lib/errors.js';
import { logger } from '../lib/logger.js';

function send(
  res: Parameters<ErrorRequestHandler>[2],
  code: ErrorCode,
  message: string,
  details?: ApiErrorBody['error']['details'],
) {
  const body: ApiErrorBody = {
    error: { code, message, requestId: res.locals.requestId as string | undefined },
  };
  if (details !== undefined) body.error.details = details;
  res.status(ERROR_STATUS[code]).json(body);
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err instanceof AppError) {
    send(res, err.code, err.message, err.details);
    return;
  }

  if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    send(res, 'VALIDATION_ERROR', 'Some fields are missing or not valid.', details);
    return;
  }

  // Errors from the JSON body reader: bad JSON or a body over 1 MB.
  const bodyError = err as { type?: string };
  if (bodyError.type === 'entity.parse.failed' || bodyError.type === 'entity.too.large') {
    send(res, 'BAD_REQUEST', 'The request could not be read.');
    return;
  }

  logger.error({ err, requestId: res.locals.requestId }, 'Unexpected error');
  send(res, 'SERVER_ERROR', 'Something went wrong. Please try again.');
};
