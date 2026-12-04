// Route layer of the events module: connects /api/events addresses and middleware to controller functions
// (API document section 8, plan events.md section 3). Every route needs a member: a logged-in user with a wedding.
// `/template/mithila` comes before `/:id` so it is never read as an id.
import { Router } from 'express';
import {
  createEventSchema,
  idParamSchema,
  putScheduleSchema,
  updateEventSchema,
} from '@mmm/shared';
import { requireAuth } from '../../middleware/requireAuth.js';
import { requireWedding } from '../../middleware/requireWedding.js';
import { validate, validateParams } from '../../middleware/validate.js';
import * as events from './events.controller.js';

export function createEventsRouter(): Router {
  const router = Router();
  router.use(requireAuth, requireWedding);
  router.get('/', events.list);
  router.post('/', validate(createEventSchema), events.create);
  router.post('/template/mithila', events.applyTemplate);
  router.get('/:id', validateParams(idParamSchema), events.get);
  router.patch('/:id', validateParams(idParamSchema), validate(updateEventSchema), events.update);
  router.put(
    '/:id/schedule',
    validateParams(idParamSchema),
    validate(putScheduleSchema),
    events.putSchedule,
  );
  router.delete('/:id', validateParams(idParamSchema), events.remove);
  router.post('/:id/duplicate', validateParams(idParamSchema), events.duplicate);
  return router;
}
