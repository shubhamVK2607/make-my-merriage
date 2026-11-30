// Checks the request body with a shared Zod schema and replaces it with the cleaned value
// (trimmed, lowercased, unknown fields removed). A problem becomes 400 VALIDATION_ERROR in the error handler.
import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';

export function validate(schema: ZodType): RequestHandler {
  return (req, _res, next) => {
    req.body = schema.parse(req.body);
    next();
  };
}
