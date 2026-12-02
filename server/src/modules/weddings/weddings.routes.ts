// Route layer of the weddings module: connects /api/wedding addresses and middleware to controller functions.
// Every route needs a logged-in user. Creating needs no wedding yet (checked in the service);
// reading needs one (404 NOT_FOUND otherwise).
import { Router } from 'express';
import { createWeddingSchema, slugCheckQuerySchema } from '@mmm/shared';
import { requireAuth } from '../../middleware/requireAuth.js';
import { validate, validateQuery } from '../../middleware/validate.js';
import * as weddings from './weddings.controller.js';

export function createWeddingsRouter(): Router {
  const router = Router();
  router.use(requireAuth);
  router.post('/', validate(createWeddingSchema), weddings.create);
  router.get('/', weddings.get);
  router.get('/slug-check', validateQuery(slugCheckQuerySchema), weddings.slugCheck);
  return router;
}
