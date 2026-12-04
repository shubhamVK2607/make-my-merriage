// Service layer of the events module (plan events.md section 3): events, their schedules, the Mithila template and
// duplicates. Business rules only, no HTTP. Every query includes weddingId, which comes from the login.
// Each event has one photo album, made, renamed and removed in the same transaction as the event (answer 1);
// albums are reached only through photos.service, the wedding date only through weddings.service.
import mongoose, { Types, type ClientSession } from 'mongoose';
import type {
  createEventSchema,
  Event as EventAnswer,
  EventCounts,
  ScheduleItem,
  scheduleItemSchema,
  TemplateResult,
  updateEventSchema,
} from '@mmm/shared';
import {
  EVENT,
  EVENT_COPY_SUFFIX,
  LIMITS,
  MITHILA_TEMPLATE,
  TEMPLATE_START_TIME,
} from '@mmm/shared';
import type { z } from 'zod';
import { AppError } from '../../lib/errors.js';
import type { SessionUser } from '../auth/auth.service.js';
import * as photosService from '../photos/photos.service.js';
import * as weddingsService from '../weddings/weddings.service.js';
import { Event, type EventFields } from './events.model.js';

type CreateEventData = z.output<typeof createEventSchema>;
type UpdateEventData = z.output<typeof updateEventSchema>;
type ScheduleItemData = z.output<typeof scheduleItemSchema>;

type StoredItem = { _id: Types.ObjectId; time: string; title: string; note?: string | null };
type EventRecord = Omit<EventFields, 'schedule'> & {
  _id: Types.ObjectId;
  schedule: StoredItem[];
  createdAt: Date;
  updatedAt: Date;
};

/** Optional event fields: `null` in a PATCH removes them. */
const OPTIONAL_FIELDS = [
  'endTime',
  'venueName',
  'address',
  'mapLink',
  'description',
  'dressCode',
] as const;

/** How many times the template is tried again after another run added the same events at the same moment. */
const TEMPLATE_TRIES = 3;

// ---------- Small helpers ----------

const notFound = () => new AppError('NOT_FOUND', 'This event does not exist.');

/** Schedule items in time order. Items with the same time keep the order they were sent in (answer 2). */
function sortedSchedule(items: ScheduleItemData[]): ScheduleItemData[] {
  // `HH:mm` text compares in time order, and Array.prototype.sort keeps equal items in place.
  return [...items].sort((a, b) => (a.time < b.time ? -1 : a.time > b.time ? 1 : 0));
}

/** The end must be after the start on the same day (answer 3). Same shape as a schema problem. */
function endBeforeStartError() {
  return new AppError('VALIDATION_ERROR', 'Some fields are missing or not valid.', [
    { field: 'endTime', message: 'validation.endTimeBeforeStart' },
  ]);
}

/** Refuses when adding `adding` events would pass the limit of 30 (LIMIT_REACHED, API document 3.2). */
async function checkRoom(weddingId: Types.ObjectId, adding: number): Promise<void> {
  // Checked before saving, so two creates at the very same moment could pass 30 by one. Accepted (plan 4.3).
  const count = await Event.countDocuments({ weddingId });
  if (count + adding > LIMITS.eventsPerWedding) {
    throw new AppError('LIMIT_REACHED', `You can add up to ${LIMITS.eventsPerWedding} events.`, {
      resource: 'events',
      limit: LIMITS.eventsPerWedding,
    });
  }
}

/**
 * The start of `text`, at most `max` long, never cutting a character such as an emoji in half (which would be
 * saved as "�"). The length counts like `String.length`, the same way the name limit is checked.
 */
function cutWholeCharacters(text: string, max: number): string {
  let out = '';
  for (const char of text) {
    if (out.length + char.length > max) break;
    out += char;
  }
  return out;
}

function isDuplicateKeyError(err: unknown): boolean {
  return (err as { code?: unknown } | null)?.code === 11000;
}

function inTransaction(work: (session: ClientSession) => Promise<void>): Promise<void> {
  // Mongoose's transaction() retries the whole callback by itself after a short network error.
  return mongoose.connection.transaction(work);
}

/**
 * Reply numbers for each event. All 0 until the guests feature exists (plan events.md 2.6).
 * TODO(guests feature): one grouped query on `invitations` (database document 7.2) fills this in.
 */
function countsFor(eventIds: Types.ObjectId[]): Map<string, EventCounts> {
  return new Map(
    eventIds.map((id) => [
      id.toString(),
      { invitedFamilies: 0, yes: 0, no: 0, pending: 0, peopleConfirmed: 0 },
    ]),
  );
}

// ---------- The Event answer ----------

function toScheduleItem(item: StoredItem): ScheduleItem {
  return {
    id: item._id.toString(),
    time: item.time,
    title: item.title,
    ...(item.note ? { note: item.note } : {}),
  };
}

/** The `Event` answer (API document 8). Optional values are left out when missing. */
export function toEventAnswer(event: EventRecord, counts: EventCounts): EventAnswer {
  return {
    id: event._id.toString(),
    name: event.name,
    date: event.date,
    startTime: event.startTime,
    ...(event.endTime ? { endTime: event.endTime } : {}),
    ...(event.venueName ? { venueName: event.venueName } : {}),
    ...(event.address ? { address: event.address } : {}),
    ...(event.mapLink ? { mapLink: event.mapLink } : {}),
    ...(event.description ? { description: event.description } : {}),
    ...(event.dressCode ? { dressCode: event.dressCode } : {}),
    needsDetails: event.needsDetails,
    ...(event.templateKey ? { templateKey: event.templateKey } : {}),
    schedule: event.schedule.map(toScheduleItem),
    counts,
    createdAt: event.createdAt.toISOString(),
    updatedAt: event.updatedAt.toISOString(),
  };
}

function answersFor(events: EventRecord[]): EventAnswer[] {
  const counts = countsFor(events.map((event) => event._id));
  return events.map((event) => {
    const eventCounts = counts.get(event._id.toString());
    if (!eventCounts) throw new Error('Counts are missing for an event');
    return toEventAnswer(event, eventCounts);
  });
}

async function readEvent(
  weddingId: Types.ObjectId,
  id: string,
  session?: ClientSession,
): Promise<EventRecord | null> {
  return (await Event.findOne({ _id: id, weddingId })
    .session(session ?? null)
    .lean()) as EventRecord | null;
}

async function readEventsByIds(
  weddingId: Types.ObjectId,
  ids: Types.ObjectId[],
): Promise<EventRecord[]> {
  const found = (await Event.find({ weddingId, _id: { $in: ids } }).lean()) as EventRecord[];
  const byId = new Map(found.map((event) => [event._id.toString(), event]));
  return ids.flatMap((id) => byId.get(id.toString()) ?? []);
}

// ---------- Reading ----------

/**
 * GET /api/events. Date, then start time, then the order they were added (the `_id` grows with time), so the
 * 11 template events keep the template's order on the same day and time.
 */
export async function listEvents(weddingId: string): Promise<EventAnswer[]> {
  const events = (await Event.find({ weddingId: new Types.ObjectId(weddingId) })
    .sort({ date: 1, startTime: 1, _id: 1 })
    .lean()) as EventRecord[];
  return answersFor(events);
}

/** GET /api/events/:id. Another wedding's event is NOT_FOUND. */
export async function getEvent(weddingId: string, id: string): Promise<EventAnswer> {
  const event = await readEvent(new Types.ObjectId(weddingId), id);
  if (!event) throw notFound();
  return answersFor([event])[0] as EventAnswer;
}

// ---------- Creating ----------

/** Saves new events and one album each, in one transaction. Returns them in the same order. */
async function saveNewEvents(
  weddingId: Types.ObjectId,
  docs: (Record<string, unknown> & { _id: Types.ObjectId; name: string })[],
): Promise<EventRecord[]> {
  await inTransaction(async (session) => {
    await Event.insertMany(docs, { session });
    await photosService.createEventAlbums({
      weddingId,
      events: docs.map((doc) => ({ id: doc._id, name: doc.name })),
      session,
    });
  });
  return readEventsByIds(
    weddingId,
    docs.map((doc) => doc._id),
  );
}

/** POST /api/events. The event and its album are saved together (answer 1). */
export async function createEvent(
  user: SessionUser,
  weddingIdText: string,
  input: CreateEventData,
): Promise<EventAnswer> {
  const weddingId = new Types.ObjectId(weddingIdText);
  await checkRoom(weddingId, 1);
  const userId = new Types.ObjectId(user.id);
  const [event] = await saveNewEvents(weddingId, [
    {
      ...input,
      _id: new Types.ObjectId(),
      weddingId,
      schedule: sortedSchedule(input.schedule ?? []),
      needsDetails: false,
      createdBy: userId,
      updatedBy: userId,
    },
  ]);
  if (!event) throw new Error('The event was not saved.');
  return answersFor([event])[0] as EventAnswer;
}

// ---------- Changing ----------

/**
 * PATCH /api/events/:id. Only the fields sent change; `null` removes an optional field. The end time is checked
 * against the start time after merging with the stored values. Saving a date, start time or venue clears
 * `needsDetails`. A new name renames the album in the same transaction.
 *
 * The read, the time check and the write all run in one transaction. If someone else changes the event after
 * this read, the write fails with a write conflict and the whole callback runs again with fresh values, so two
 * edits at the same moment can never save an end before the start. (`timestamps` always changes `updatedAt`, so
 * the write is never a no-op that would skip the conflict.)
 */
export async function updateEvent(
  user: SessionUser,
  weddingIdText: string,
  id: string,
  input: UpdateEventData,
): Promise<EventAnswer> {
  const weddingId = new Types.ObjectId(weddingIdText);

  const set: Record<string, unknown> = { updatedBy: new Types.ObjectId(user.id) };
  const unset: Record<string, ''> = {};
  if (input.name !== undefined) set.name = input.name;
  if (input.date !== undefined) set.date = input.date;
  if (input.startTime !== undefined) set.startTime = input.startTime;
  for (const field of OPTIONAL_FIELDS) {
    const value = input[field];
    if (value === null) unset[field] = '';
    else if (value !== undefined) set[field] = value;
  }
  if (input.schedule !== undefined) set.schedule = sortedSchedule(input.schedule);
  if (input.date !== undefined || input.startTime !== undefined || input.venueName !== undefined) {
    set.needsDetails = false;
  }

  await inTransaction(async (session) => {
    const current = await readEvent(weddingId, id, session);
    if (!current) throw notFound();

    const start = input.startTime ?? current.startTime;
    const end =
      input.endTime === null ? undefined : (input.endTime ?? current.endTime ?? undefined);
    if (end !== undefined && end <= start) throw endBeforeStartError();

    const renamed = input.name !== undefined && input.name !== current.name;
    await Event.updateOne(
      { _id: current._id, weddingId },
      { $set: set, ...(Object.keys(unset).length > 0 ? { $unset: unset } : {}) },
      { session },
    );
    if (renamed && input.name !== undefined) {
      await photosService.renameEventAlbum({
        weddingId,
        eventId: current._id,
        name: input.name,
        session,
      });
    }
  });

  // Deleted by someone else in the meantime: answer as for any missing event.
  return getEvent(weddingIdText, id);
}

/** PUT /api/events/:id/schedule. Replaces the whole schedule, saved in time order. */
export async function replaceSchedule(
  user: SessionUser,
  weddingIdText: string,
  id: string,
  items: ScheduleItemData[],
): Promise<EventAnswer> {
  const weddingId = new Types.ObjectId(weddingIdText);
  const event = (await Event.findOneAndUpdate(
    { _id: id, weddingId },
    { $set: { schedule: sortedSchedule(items), updatedBy: new Types.ObjectId(user.id) } },
    { returnDocument: 'after' },
  ).lean()) as EventRecord | null;
  if (!event) throw notFound();
  return answersFor([event])[0] as EventAnswer;
}

// ---------- Deleting ----------

/**
 * DELETE /api/events/:id. Removes the event and its album in one transaction. When no event of this wedding has
 * this id (already deleted, never existed, or another wedding's), nothing is deleted and the caller still answers
 * 204 (owner's change 1, API document 2.8).
 *
 * Steps that come with later features, in the order of database document 6.1, each through its own service:
 * TODO(guests): delete the event's invitations, then rebuild each affected family's rsvpSummary.
 * TODO(vendors, card): remove the event id from every vendor's `eventIds` and from the card's `eventIds`.
 * TODO(tasks, expenses, live streams): remove `eventId` from records that point to the event.
 * TODO(photos): move the album's photos to General (inside removeEventAlbum).
 */
export async function deleteEvent(weddingIdText: string, id: string): Promise<void> {
  const weddingId = new Types.ObjectId(weddingIdText);
  await inTransaction(async (session) => {
    const deleted = await Event.findOneAndDelete({ _id: id, weddingId }, { session }).lean();
    if (!deleted) return;
    await photosService.removeEventAlbum({ weddingId, eventId: deleted._id, session });
  });
}

// ---------- The Mithila template ----------

/**
 * POST /api/events/template/mithila. Adds the template events that are not in the wedding yet, on the wedding date
 * at 10:00 with `needsDetails`, each with its album, in one transaction. If they do not all fit under 30, nothing
 * is added (answer 5). If another run adds the same events at the same moment, the unique template index makes
 * this transaction fail and roll back; it then starts again and skips what now exists (owner's change 2).
 */
export async function applyMithilaTemplate(
  user: SessionUser,
  weddingIdText: string,
): Promise<TemplateResult> {
  const weddingId = new Types.ObjectId(weddingIdText);
  const userId = new Types.ObjectId(user.id);
  const keys = MITHILA_TEMPLATE.map((entry) => entry.key);

  for (let attempt = 1; ; attempt += 1) {
    const existing = await Event.find({ weddingId, templateKey: { $in: keys } })
      .select('templateKey')
      .lean();
    const have = new Set(existing.map((event) => event.templateKey));
    const toAdd = MITHILA_TEMPLATE.filter((entry) => !have.has(entry.key));
    const skipped = keys.filter((key) => have.has(key));
    if (toAdd.length === 0) return { created: [], skipped };

    await checkRoom(weddingId, toAdd.length);
    const date = await weddingsService.getWeddingDate(weddingIdText);
    const docs = toAdd.map((entry) => ({
      _id: new Types.ObjectId(),
      weddingId,
      name: entry.name,
      description: entry.description,
      date,
      startTime: TEMPLATE_START_TIME,
      needsDetails: true,
      templateKey: entry.key,
      schedule: [],
      createdBy: userId,
      updatedBy: userId,
    }));

    try {
      return { created: answersFor(await saveNewEvents(weddingId, docs)), skipped };
    } catch (err) {
      if (!isDuplicateKeyError(err) || attempt >= TEMPLATE_TRIES) throw err;
    }
  }
}

// ---------- Duplicate ----------

/** POST /api/events/:id/duplicate. Copies the details and the schedule into "Haldi (copy)", with its own album. */
export async function duplicateEvent(
  user: SessionUser,
  weddingIdText: string,
  id: string,
): Promise<EventAnswer> {
  const weddingId = new Types.ObjectId(weddingIdText);
  const source = await readEvent(weddingId, id);
  if (!source) throw notFound();
  await checkRoom(weddingId, 1);

  const userId = new Types.ObjectId(user.id);
  const base = cutWholeCharacters(
    source.name,
    EVENT.nameMaxLength - EVENT_COPY_SUFFIX.length,
  ).trimEnd();
  const optional = Object.fromEntries(
    OPTIONAL_FIELDS.flatMap((field) => (source[field] ? [[field, source[field]]] : [])),
  );
  const [copy] = await saveNewEvents(weddingId, [
    {
      ...optional,
      _id: new Types.ObjectId(),
      weddingId,
      name: `${base}${EVENT_COPY_SUFFIX}`,
      date: source.date,
      startTime: source.startTime,
      needsDetails: source.needsDetails,
      // No templateKey: the copy is not the template's event.
      schedule: source.schedule.map((item) => ({
        time: item.time,
        title: item.title,
        ...(item.note ? { note: item.note } : {}),
      })),
      createdBy: userId,
      updatedBy: userId,
    },
  ]);
  if (!copy) throw new Error('The copy was not saved.');
  return answersFor([copy])[0] as EventAnswer;
}
