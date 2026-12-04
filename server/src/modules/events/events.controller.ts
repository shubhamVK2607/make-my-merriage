// Controller layer of the events module: reads the request, calls one service function, sends the answer.
// No try/catch: errors go to the error handler. The wedding always comes from the login (req.wedding), never
// from the body or the address.
import type { Request, RequestHandler } from 'express';
import type { createEventSchema, putScheduleSchema, updateEventSchema } from '@mmm/shared';
import type { z } from 'zod';
import type { SessionUser } from '../auth/auth.service.js';
import * as eventsService from './events.service.js';

/** requireAuth and requireWedding run first on these routes, so both are always there. */
function member(req: Request): { user: SessionUser; weddingId: string } {
  if (!req.user || !req.wedding) throw new Error('requireAuth and requireWedding must run first');
  return { user: req.user, weddingId: req.wedding.id };
}

/** The `:id` in the address (already checked by validateParams). */
function eventId(req: Request): string {
  return String(req.params.id);
}

export const list: RequestHandler = async (req, res) => {
  res.json({ items: await eventsService.listEvents(member(req).weddingId) });
};

export const create: RequestHandler = async (req, res) => {
  const { user, weddingId } = member(req);
  const event = await eventsService.createEvent(
    user,
    weddingId,
    req.body as z.output<typeof createEventSchema>,
  );
  res.status(201).json(event);
};

export const get: RequestHandler = async (req, res) => {
  res.json(await eventsService.getEvent(member(req).weddingId, eventId(req)));
};

export const update: RequestHandler = async (req, res) => {
  const { user, weddingId } = member(req);
  res.json(
    await eventsService.updateEvent(
      user,
      weddingId,
      eventId(req),
      req.body as z.output<typeof updateEventSchema>,
    ),
  );
};

export const putSchedule: RequestHandler = async (req, res) => {
  const { user, weddingId } = member(req);
  const { items } = req.body as z.output<typeof putScheduleSchema>;
  res.json(await eventsService.replaceSchedule(user, weddingId, eventId(req), items));
};

export const remove: RequestHandler = async (req, res) => {
  await eventsService.deleteEvent(member(req).weddingId, eventId(req));
  res.status(204).end();
};

export const applyTemplate: RequestHandler = async (req, res) => {
  const { user, weddingId } = member(req);
  res.status(201).json(await eventsService.applyMithilaTemplate(user, weddingId));
};

export const duplicate: RequestHandler = async (req, res) => {
  const { user, weddingId } = member(req);
  res.status(201).json(await eventsService.duplicateEvent(user, weddingId, eventId(req)));
};
