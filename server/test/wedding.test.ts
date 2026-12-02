// API tests for /api/wedding: create (one transaction), read, the address check, and `wedding` in GET /api/auth/me
// (plan setup.md section 8).
import mongoose from 'mongoose';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { connectDb, disconnectDb } from '../src/config/db.js';
import { initModels } from '../src/config/models.js';
import { User } from '../src/modules/auth/auth.model.js';
import { WeddingMember } from '../src/modules/organizers/organizers.model.js';
import { Album } from '../src/modules/photos/photos.model.js';
import { Wedding } from '../src/modules/weddings/weddings.model.js';
import { newBrowser, ORIGIN, riya } from './helpers.js';

const details = { brideName: 'Riya', groomName: 'Arjun', date: '2027-02-27', city: 'Patna' };

let userCount = 0;

/** A fresh browser with a new logged-in user (no wedding yet). */
async function loggedIn() {
  userCount += 1;
  const browser = newBrowser();
  const email = `user${userCount}@example.com`;
  await browser.post('/api/auth/signup', { ...riya, email });
  return { ...browser, email };
}

const slugCheck = (browser: Awaited<ReturnType<typeof loggedIn>>, slug: string) =>
  browser.agent.get('/api/wedding/slug-check').query({ slug });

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
    mongoose.connection.collection('sessions').deleteMany({}),
  ]);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('POST /api/wedding', () => {
  it('creates a draft wedding with its owner membership and General album', async () => {
    const browser = await loggedIn();
    const res = await browser.post('/api/wedding', { ...details, slug: 'riya-arjun-27feb' });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      ...details,
      slug: 'riya-arjun-27feb',
      theme: 'traditional',
      websiteStatus: 'draft',
      replyToEmail: browser.email,
      websiteUrl: `${ORIGIN}/riya-arjun-27feb`,
      reminderSettings: { enabled: true, firstAfterDays: 7, repeatDays: 7, maxCount: 3 },
      photos: { uploadsOpen: true, limit: 1000, count: 0 },
    });
    expect(JSON.stringify(res.body)).not.toContain('photoToken');

    const user = await User.findOne({ email: browser.email });
    const members = await WeddingMember.find({}).lean();
    expect(members).toHaveLength(1);
    expect(members[0]).toMatchObject({ role: 'owner' });
    expect(members[0]?.userId.toString()).toBe(user?.id);
    expect(members[0]?.weddingId.toString()).toBe(res.body.id);

    const albums = await Album.find({}).lean();
    expect(albums).toHaveLength(1);
    expect(albums[0]).toMatchObject({ isGeneral: true, name: 'General', photoCount: 0 });

    const saved = await Wedding.findById(res.body.id).lean();
    expect(saved?.photoToken).toMatch(/^[a-z2-9]{12}$/);
  });

  it('puts the wedding in GET /api/auth/me and GET /api/wedding; without one GET /api/wedding is 404', async () => {
    const browser = await loggedIn();
    const none = await browser.get('/api/wedding');
    expect(none.status).toBe(404);
    expect(none.body.error.code).toBe('NOT_FOUND');

    const created = await browser.post('/api/wedding', details);
    const me = await browser.get('/api/auth/me');
    expect(me.body.wedding).toEqual({
      id: created.body.id,
      slug: created.body.slug,
      role: 'owner',
      brideName: 'Riya',
      groomName: 'Arjun',
    });

    const read = await browser.get('/api/wedding');
    expect(read.status).toBe(200);
    expect(read.body).toEqual(created.body);
  });

  it('refuses a second wedding, also when two creates arrive at once', async () => {
    const first = await loggedIn();
    await first.post('/api/wedding', details);
    const again = await first.post('/api/wedding', { ...details, slug: 'another-one' });
    expect(again.status).toBe(409);
    expect(again.body.error.code).toBe('ALREADY_HAS_WEDDING');

    const second = await loggedIn();
    const both = await Promise.all([
      second.post('/api/wedding', { ...details, slug: 'twin-a' }),
      second.post('/api/wedding', { ...details, slug: 'twin-b' }),
    ]);
    expect(both.map((res) => res.status).sort()).toEqual([201, 409]);
    expect(both.find((res) => res.status === 409)?.body.error.code).toBe('ALREADY_HAS_WEDDING');
    expect(await Wedding.countDocuments({ slug: { $in: ['twin-a', 'twin-b'] } })).toBe(1);
    expect(await WeddingMember.countDocuments({})).toBe(2);
    expect(await Album.countDocuments({})).toBe(2);
  });

  it('answers SLUG_TAKEN with suggestions, SLUG_RESERVED, and makes a free slug when none is sent', async () => {
    await (await loggedIn()).post('/api/wedding', { ...details, slug: 'riya-arjun-27feb' });

    const taken = await (
      await loggedIn()
    ).post('/api/wedding', {
      ...details,
      slug: 'riya-arjun-27feb',
    });
    expect(taken.status).toBe(409);
    expect(taken.body.error.code).toBe('SLUG_TAKEN');
    expect(taken.body.error.details.suggestions).toEqual([
      'riya-arjun-27feb-2',
      'riya-arjun-27feb-3',
      'riya-arjun-27feb-4',
    ]);

    const reserved = await (await loggedIn()).post('/api/wedding', { ...details, slug: 'admin' });
    expect(reserved.status).toBe(422);
    expect(reserved.body.error.code).toBe('SLUG_RESERVED');

    // No slug: made from the names and date, `-2` because the plain one is taken.
    const made = await (await loggedIn()).post('/api/wedding', details);
    expect(made.status).toBe(201);
    expect(made.body.slug).toBe('riya-arjun-27feb-2');
  });

  it('saves nothing when a step inside the transaction fails', async () => {
    const browser = await loggedIn();
    vi.spyOn(Album, 'create').mockRejectedValueOnce(new Error('album step failed'));

    const res = await browser.post('/api/wedding', details);
    expect(res.status).toBe(500);
    expect(await Wedding.countDocuments({})).toBe(0);
    expect(await WeddingMember.countDocuments({})).toBe(0);
    expect(await Album.countDocuments({})).toBe(0);
  });
});

describe('GET /api/wedding/slug-check', () => {
  it('answers available, taken with suggestions, reserved and invalid', async () => {
    const browser = await loggedIn();
    await (await loggedIn()).post('/api/wedding', { ...details, slug: 'riya-arjun' });

    expect((await slugCheck(browser, 'riya-weds-arjun')).body).toEqual({
      slug: 'riya-weds-arjun',
      available: true,
      websiteUrl: `${ORIGIN}/riya-weds-arjun`,
    });
    expect((await slugCheck(browser, ' Riya-Arjun ')).body).toEqual({
      slug: 'riya-arjun',
      available: false,
      reason: 'taken',
      suggestions: ['riya-arjun-2', 'riya-arjun-3', 'riya-arjun-4'],
      websiteUrl: `${ORIGIN}/riya-arjun`,
    });
    expect((await slugCheck(browser, 'admin')).body).toMatchObject({
      available: false,
      reason: 'reserved',
    });
    expect((await slugCheck(browser, '<script>')).body).toMatchObject({
      available: false,
      reason: 'invalid',
    });
  });

  it('answers 401 when logged out', async () => {
    const res = await newBrowser().agent.get('/api/wedding/slug-check').query({ slug: 'abc' });
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('NOT_LOGGED_IN');
  });
});
