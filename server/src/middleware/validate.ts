// Checks the request with a shared Zod schema (trimmed, lowercased, unknown fields removed).
// A problem becomes 400 VALIDATION_ERROR in the error handler.
// - validate(schema): the JSON body, replaced by the cleaned value. A body that is not a JSON object
//   (missing, wrong content type, or a list) is 400 BAD_REQUEST (API document 3.2).
// - validateQuery(schema): the query string. Express 5 does not allow replacing `req.query`, so the
//   cleaned value goes on `req.validQuery`.
// - validateParams(schema): the path values (for example `:id`). A malformed one is 400 BAD_REQUEST, not
//   VALIDATION_ERROR (API document 3.2: "a malformed path value").
import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';
import { AppError } from '../lib/errors.js';

declare module 'express-serve-static-core' {
  interface Request {
    /** Set by validateQuery: the cleaned query string. */
    validQuery?: unknown;
  }
}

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

export function validateParams(schema: ZodType): RequestHandler {
  return (req, _res, next) => {
    if (!schema.safeParse(req.params).success) {
      throw new AppError('BAD_REQUEST', 'The address of this request is not valid.');
    }
    next();
  };
}

export function validateQuery(schema: ZodType): RequestHandler {
  return (req, _res, next) => {
    req.validQuery = schema.parse(req.query);
    next();
  };
}
