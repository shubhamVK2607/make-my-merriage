// API tests for /api/events: events, schedules, the Mithila template, duplicates, and each event's album
// (plan events.md section 8). In-memory replica set, so the transactions are real.
import mongoose from 'mongoose';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { connectDb, disconnectDb } from '../src/config/db.js';
import { initModels } from '../src/config/models.js';
import { User } from '../src/modules/auth/auth.model.js';
import { Event } from '../src/modules/events/events.model.js';
import { WeddingMember } from '../src/modules/organizers/organizers.model.js';
import { Album } from '../src/modules/photos/photos.model.js';
import { Wedding } from '../src/modules/weddings/weddings.model.js';
import { newBrowser, riya, withWedding } from './helpers.js';

const haldi = { name: 'Haldi', date: '2027-02-25', startTime: '10:00' };

type Owner = Awaited<ReturnType<typeof withWedding>>;

const addEvent = (owner: Owner, body: object = haldi) => owner.post('/api/events', body);

/** Event albums of a wedding (not the General one). */
const eventAlbums = (weddingId: string) => Album.find({ weddingId, isGeneral: false }).lean();

beforeAll(async () => {
  await connectDb();
  await initModels();
});

afterAll(async () => {
  await disconnectDb();
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Wedding.deleteMany({}),
    WeddingMember.deleteMany({}),
    Album.deleteMany({}),
    Event.deleteMany({}),
    mongoose.connection.collection('sessions').deleteMany({}),
  ]);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('POST and GET /api/events', () => {
  it('creates an event with its album, and lists events by date then time', async () => {
    const owner = await withWedding();
    const res = await addEvent(owner, {
      ...haldi,
      endTime: '13:00',
      venueName: 'Courtyard, Boring Road',
      schedule: [
        { time: '10:30', title: 'Haldi ceremony begins' },
        { time: '10:00', title: 'Guests arrive', note: 'Welcome drinks' },
      ],
    });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      ...haldi,
      endTime: '13:00',
      venueName: 'Courtyard, Boring Road',
      needsDetails: false,
      counts: { invitedFamilies: 0, yes: 0, no: 0, pending: 0, peopleConfirmed: 0 },
    });
    expect(res.body.schedule.map((item: { time: string }) => item.time)).toEqual([
      '10:00',
      '10:30',
    ]);

    const albums = await eventAlbums(owner.weddingId);
    expect(albums).toHaveLength(1);
    expect(albums[0]).toMatchObject({ name: 'Haldi', photoCount: 0 });
    expect(albums[0]?.eventId?.toString()).toBe(res.body.id);

    await addEvent(owner, { name: 'Tilak', date: '2027-02-24', startTime: '16:00' });
    await addEvent(owner, { name: 'Mehndi', date: '2027-02-25', startTime: '16:00' });
    const list = await owner.get('/api/events');
    expect(list.status).toBe(200);
    expect(list.body.items.map((event: { name: string }) => event.name)).toEqual([
      'Tilak',
      'Haldi',
      'Mehndi',
    ]);
  });

  it('refuses the 31st event with LIMIT_REACHED', async () => {
    const owner = await withWedding();
    await Event.insertMany(
      Array.from({ length: 30 }, (_, n) => ({
        weddingId: owner.weddingId,
        name: `Event ${n + 1}`,
        date: '2027-02-20',
        startTime: '10:00',
        createdBy: owner.weddingId,
        updatedBy: owner.weddingId,
      })),
    );
    const res = await addEvent(owner);
    expect(res.status).toBe(422);
    expect(res.body.error).toMatchObject({
      code: 'LIMIT_REACHED',
      details: { resource: 'events', limit: 30 },
    });
  });

  it('saves nothing when the album step fails', async () => {
    const owner = await withWedding();
    vi.spyOn(Album, 'insertMany').mockRejectedValueOnce(new Error('album step failed'));
    const res = await addEvent(owner);
    expect(res.status).toBe(500);
    expect(await Event.countDocuments({})).toBe(0);
    expect(await eventAlbums(owner.weddingId)).toHaveLength(0);
  });
});

describe('PATCH /api/events/:id and PUT /api/events/:id/schedule', () => {
  it('changes only what is sent, clears with null, renames the album and clears needsDetails', async () => {
    const owner = await withWedding();
    await owner.post('/api/events/template/mithila');
    const haldiEvent = await Event.findOne({ templateKey: 'mithila.v2.haldiMehndi' }).lean();
    const id = haldiEvent?._id.toString() ?? '';

    const renamed = await owner.patch(`/api/events/${id}`, { name: 'Haldi Ceremony' });
    expect(renamed.status).toBe(200);
    expect(renamed.body).toMatchObject({ name: 'Haldi Ceremony', needsDetails: true });
    expect((await Album.findOne({ eventId: id }).lean())?.name).toBe('Haldi Ceremony');

    const withVenue = await owner.patch(`/api/events/${id}`, { venueName: 'Courtyard' });
    expect(withVenue.body).toMatchObject({ venueName: 'Courtyard', needsDetails: false });

    const cleared = await owner.patch(`/api/events/${id}`, { venueName: null });
    expect(cleared.status).toBe(200);
    expect(cleared.body.venueName).toBeUndefined();
    expect(cleared.body.name).toBe('Haldi Ceremony');
    expect(cleared.body.description).toBe(
      'Turmeric ceremony and henna application before the wedding',
    );
  });

  it('checks the end time against the stored start time', async () => {
    const owner = await withWedding();
    const created = await addEvent(owner);
    const res = await owner.patch(`/api/events/${created.body.id}`, { endTime: '09:00' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatchObject({
      code: 'VALIDATION_ERROR',
      details: [{ field: 'endTime', message: 'validation.endTimeBeforeStart' }],
    });
  });

  it('never saves an end before the start when another edit lands at the same moment', async () => {
    const owner = await withWedding();
    const created = await addEvent(owner); // 10:00, no end time
    const id = created.body.id as string;

    // This PATCH reads the event (10:00, no end); right after, another edit moves the start to 12:00.
    const realFindOne = Event.findOne.bind(Event);
    vi.spyOn(Event, 'findOne').mockImplementationOnce(((
      ...args: Parameters<typeof realFindOne>
    ) => {
      const query = realFindOne(...args);
      const racing = {
        session: (session: mongoose.ClientSession | null) => {
          query.session(session);
          return racing;
        },
        lean: async () => {
          const seen = await query.lean();
          await Event.collection.updateOne(
            { _id: new mongoose.Types.ObjectId(id) },
            { $set: { startTime: '12:00' } },
          );
          return seen;
        },
      };
      return racing;
    }) as never);

    const res = await owner.patch(`/api/events/${id}`, { endTime: '11:00' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatchObject({
      code: 'VALIDATION_ERROR',
      details: [{ field: 'endTime', message: 'validation.endTimeBeforeStart' }],
    });
    const stored = await Event.findById(id).lean();
    expect(stored?.startTime).toBe('12:00');
    expect(stored?.endTime).toBeUndefined();
  });

  it('saves the schedule in time order and refuses 31 items', async () => {
    const owner = await withWedding();
    const created = await addEvent(owner);
    const res = await owner.put(`/api/events/${created.body.id}/schedule`, {
      items: [
        { time: '12:30', title: 'Lunch' },
        { time: '10:00', title: 'Guests arrive' },
        { time: '10:00', title: 'Welcome drinks' },
      ],
    });
    expect(res.status).toBe(200);
    expect(res.body.schedule.map((item: { title: string }) => item.title)).toEqual([
      'Guests arrive',
      'Welcome drinks',
      'Lunch',
    ]);

    const tooMany = await owner.put(`/api/events/${created.body.id}/schedule`, {
      items: Array.from({ length: 31 }, () => ({ time: '10:00', title: 'Item' })),
    });
    expect(tooMany.status).toBe(400);
  });
});

describe('DELETE /api/events/:id', () => {
  it('deletes the event and its album; a second delete is still 204', async () => {
    const owner = await withWedding();
    const created = await addEvent(owner);

    expect((await owner.del(`/api/events/${created.body.id}`)).status).toBe(204);
    expect(await Event.countDocuments({})).toBe(0);
    expect(await eventAlbums(owner.weddingId)).toHaveLength(0);
    expect(await Album.countDocuments({ isGeneral: true })).toBe(1);

    expect((await owner.del(`/api/events/${created.body.id}`)).status).toBe(204);
    expect((await owner.get(`/api/events/${created.body.id}`)).status).toBe(404);
  });
});

describe('POST /api/events/template/mithila', () => {
  it('adds the 5 events with albums once, and skips them the second time', async () => {
    const owner = await withWedding();
    const first = await owner.post('/api/events/template/mithila');
    expect(first.status).toBe(201);
    expect(first.body.skipped).toEqual([]);
    expect(first.body.created).toHaveLength(5);
    expect(first.body.created[0]).toMatchObject({
      name: 'Sagun and Tilak',
      date: '2027-02-27',
      startTime: '10:00',
      needsDetails: true,
      templateKey: 'mithila.v2.sagunTilak',
    });
    expect(await eventAlbums(owner.weddingId)).toHaveLength(5);

    // Same date and time: the list keeps the template's order.
    const list = await owner.get('/api/events');
    expect(list.body.items.map((event: { name: string }) => event.name).slice(0, 3)).toEqual([
      'Sagun and Tilak',
      'Matkor',
      'Haldi and Mehndi',
    ]);

    const second = await owner.post('/api/events/template/mithila');
    expect(second.status).toBe(201);
    expect(second.body.created).toEqual([]);
    expect(second.body.skipped).toHaveLength(5);
    expect(await Event.countDocuments({})).toBe(5);
  });

  it('adds each event once when two runs start at the same moment', async () => {
    const owner = await withWedding();
    const both = await Promise.all([
      owner.post('/api/events/template/mithila'),
      owner.post('/api/events/template/mithila'),
    ]);
    expect(both.map((res) => res.status)).toEqual([201, 201]);
    const createdTotal = both.reduce((sum, res) => sum + res.body.created.length, 0);
    expect(createdTotal).toBe(5);
    expect(await Event.countDocuments({})).toBe(5);
    expect(await eventAlbums(owner.weddingId)).toHaveLength(5);
  });

  it('retries after a duplicate key error and skips the event that now exists', async () => {
    const owner = await withWedding();
    // Another run saved Haldi and Mehndi a moment ago, but this run's first look did not see it yet.
    await Event.create({
      weddingId: owner.weddingId,
      name: 'Haldi and Mehndi',
      date: '2027-02-27',
      startTime: '10:00',
      needsDetails: true,
      templateKey: 'mithila.v2.haldiMehndi',
      createdBy: owner.weddingId,
      updatedBy: owner.weddingId,
    });
    const notSeenYet = { select: () => ({ lean: () => Promise.resolve([]) }) };
    const findSpy = vi.spyOn(Event, 'find').mockImplementationOnce(() => notSeenYet as never);
    const insertSpy = vi.spyOn(Event, 'insertMany');

    const res = await owner.post('/api/events/template/mithila');
    expect(res.status).toBe(201);
    expect(insertSpy).toHaveBeenCalledTimes(2);
    expect(findSpy).toHaveBeenCalled();
    expect(res.body.created).toHaveLength(4);
    expect(res.body.skipped).toEqual(['mithila.v2.haldiMehndi']);
    expect(await Event.countDocuments({ templateKey: 'mithila.v2.haldiMehndi' })).toBe(1);
    expect(await Event.countDocuments({})).toBe(5);
    // The failed first try left nothing behind: only the 4 new events have albums.
    expect(await eventAlbums(owner.weddingId)).toHaveLength(4);
  });

  it('keeps events with the first version’s keys and still adds the 5 new ones', async () => {
    const owner = await withWedding();
    await Event.create({
      weddingId: owner.weddingId,
      name: 'Haldi',
      date: '2027-02-25',
      startTime: '10:00',
      needsDetails: true,
      templateKey: 'mithila.haldi',
      createdBy: owner.weddingId,
      updatedBy: owner.weddingId,
    });
    const res = await owner.post('/api/events/template/mithila');
    expect(res.status).toBe(201);
    expect(res.body.created).toHaveLength(5);
    expect(res.body.skipped).toEqual([]);
    expect(await Event.countDocuments({ templateKey: 'mithila.haldi' })).toBe(1);
    expect(await Event.countDocuments({})).toBe(6);
  });

  it('adds nothing when the template does not fit under 30 events', async () => {
    const owner = await withWedding();
    await Event.insertMany(
      Array.from({ length: 26 }, (_, n) => ({
        weddingId: owner.weddingId,
        name: `Event ${n + 1}`,
        date: '2027-02-20',
        startTime: '10:00',
        createdBy: owner.weddingId,
        updatedBy: owner.weddingId,
      })),
    );
    const res = await owner.post('/api/events/template/mithila');
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('LIMIT_REACHED');
    expect(await Event.countDocuments({})).toBe(26);
  });
});

describe('POST /api/events/:id/duplicate', () => {
  it('copies details and schedule into "(copy)", without the template key, with its own album', async () => {
    const owner = await withWedding();
    await owner.post('/api/events/template/mithila');
    const source = await Event.findOne({ templateKey: 'mithila.v2.haldiMehndi' }).lean();
    await owner.put(`/api/events/${source?._id.toString()}/schedule`, {
      items: [{ time: '10:00', title: 'Guests arrive' }],
    });

    const res = await owner.post(`/api/events/${source?._id.toString()}/duplicate`);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      name: 'Haldi and Mehndi (copy)',
      description: 'Turmeric ceremony and henna application before the wedding',
      needsDetails: true,
      schedule: [{ time: '10:00', title: 'Guests arrive' }],
    });
    expect(res.body.templateKey).toBeUndefined();
    expect((await Album.findOne({ eventId: res.body.id }).lean())?.name).toBe(
      'Haldi and Mehndi (copy)',
    );
  });

  it('cuts a long name without splitting an emoji', async () => {
    const owner = await withWedding();
    // 52 letters and a ring emoji (2 code units): 54 long. Only 53 fit before " (copy)".
    const created = await addEvent(owner, { ...haldi, name: `${'a'.repeat(52)}💍` });
    expect(created.status).toBe(201);

    const res = await owner.post(`/api/events/${created.body.id}/duplicate`);
    expect(res.status).toBe(201);
    expect(res.body.name).toBe(`${'a'.repeat(52)} (copy)`);
    expect(res.body.name).not.toContain('�');
    expect((await Album.findOne({ eventId: res.body.id }).lean())?.name).toBe(res.body.name);
  });
});

describe('Access', () => {
  it('needs a login and a wedding; a malformed id is 400', async () => {
    expect((await newBrowser().get('/api/events')).status).toBe(401);

    const noWedding = newBrowser();
    await noWedding.post('/api/auth/signup', { ...riya, email: 'nowedding@example.com' });
    const refused = await noWedding.get('/api/events');
    expect(refused.status).toBe(403);
    expect(refused.body.error.code).toBe('NOT_ALLOWED');

    const owner = await withWedding();
    const bad = await owner.get('/api/events/abc');
    expect(bad.status).toBe(400);
    expect(bad.body.error.code).toBe('BAD_REQUEST');
  });

  it("keeps weddings apart: another wedding's event is 404, and DELETE is 204 but deletes nothing", async () => {
    const a = await withWedding();
    const b = await withWedding();
    const created = await addEvent(a);
    const path = `/api/events/${created.body.id}`;

    expect((await b.get('/api/events')).body.items).toEqual([]);
    expect((await b.get(path)).status).toBe(404);
    expect((await b.patch(path, { name: 'Taken over' })).status).toBe(404);
    expect((await b.put(`${path}/schedule`, { items: [] })).status).toBe(404);
    expect((await b.post(`${path}/duplicate`)).status).toBe(404);
    expect((await b.del(path)).status).toBe(204);

    const still = await a.get(path);
    expect(still.status).toBe(200);
    expect(still.body.name).toBe('Haldi');
    expect(await eventAlbums(a.weddingId)).toHaveLength(1);
    expect(await Event.countDocuments({})).toBe(1);
  });
});
