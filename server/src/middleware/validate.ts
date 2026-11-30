// Checks the request body with a shared Zod schema and replaces it with the cleaned value
// (trimmed, lowercased, unknown fields removed). A problem becomes 400 VALIDATION_ERROR in the error handler.
// A body that is not a JSON object (missing, wrong content type, or a list) is 400 BAD_REQUEST (API document 3.2).
import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';
import { AppError } from '../lib/errors.js';

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function validate(schema: ZodType): RequestHandler {
  return (req, _res, next) => {
    // express.json() leaves the body empty when the request is not sent as JSON.
    if (!isPlainObject(req.body)) {
      throw new AppError('BAD_REQUEST', 'The request could not be read.');
    }
    req.body = schema.parse(req.body);
    next();
  };
}
