// API tests for /api/auth: sign up, log in, who am I, log out, the session cookie and the rate limits.
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { connectDb, disconnectDb } from '../src/config/db.js';
import { sessionCookieOptions } from '../src/config/session.js';
import { User } from '../src/modules/auth/auth.model.js';
import { createApp } from '../src/app.js';
import { newBrowser, riya, sessionCookie } from './helpers.js';

const sessions = () => mongoose.connection.collection('sessions');

beforeAll(async () => {
  await connectDb();
  await User.init(); // builds the unique email index before the tests use it
});

afterAll(async () => {
  await disconnectDb();
});

beforeEach(async () => {
  await User.deleteMany({});
  await sessions().deleteMany({});
});

describe('POST /api/auth/signup', () => {
  it('creates the user, answers 201 with Me and sets the cookie', async () => {
    const browser = newBrowser();
    const res = await browser.post('/api/auth/signup', { ...riya, email: ' Riya@Example.com ' });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      user: { id: expect.any(String), name: riya.name, email: riya.email, emailVerified: false },
    });
    expect(sessionCookie(res)).toBeDefined();
    for (const secret of ['passwordHash', 'sessionVersion', '__v', riya.password]) {
      expect(JSON.stringify(res.body)).not.toContain(secret);
    }

    const saved = await User.findOne({ email: riya.email }).select('+passwordHash');
    expect(saved?.passwordHash).toMatch(/^\$2b\$12\$/);
    expect(saved?.passwordHash).not.toContain(riya.password);
  });

  it('answers 409 EMAIL_EXISTS for an email that exists in another case, and for two sign ups at once', async () => {
    await newBrowser().post('/api/auth/signup', riya);
    const again = await newBrowser().post('/api/auth/signup', {
      ...riya,
      email: 'RIYA@example.com',
    });
    expect(again.status).toBe(409);
    expect(again.body.error.code).toBe('EMAIL_EXISTS');

    const both = await Promise.all([
      newBrowser().post('/api/auth/signup', { ...riya, email: 'same@example.com' }),
      newBrowser().post('/api/auth/signup', { ...riya, email: 'same@example.com' }),
    ]);
    expect(both.map((res) => res.status).sort()).toEqual([201, 409]);
  });

  it('answers 400 VALIDATION_ERROR with field details for missing or weak fields', async () => {
    const res = await newBrowser().post('/api/auth/signup', { email: 'riya@', password: 'abc' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details).toEqual([
      { field: 'name', message: 'validation.nameRequired' },
      { field: 'email', message: 'validation.emailInvalid' },
      { field: 'password', message: 'validation.passwordWeak' },
    ]);
  });
});

describe('POST /api/auth/login', () => {
  it('logs in with a new session ID, so the old cookie stops working, and sets lastLoginAt', async () => {
    const browser = newBrowser();
    const signedUp = await browser.post('/api/auth/signup', riya);
    const oldCookie = sessionCookie(signedUp)!.split(';')[0]!;
    await User.updateOne({ email: riya.email }, { $unset: { lastLoginAt: 1 } });

    const res = await browser.post('/api/auth/login', {
      email: 'RIYA@EXAMPLE.COM',
      password: riya.password,
    });
    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ email: riya.email, name: riya.name });
    const newCookie = sessionCookie(res)!.split(';')[0]!;
    expect(newCookie).not.toBe(oldCookie);

    const withOld = await request(createApp()).get('/api/auth/me').set('Cookie', oldCookie);
    expect(withOld.status).toBe(401);
    expect((await browser.get('/api/auth/me')).status).toBe(200);
    expect((await User.findOne({ email: riya.email }))?.lastLoginAt).toBeInstanceOf(Date);
  });

  it('gives exactly the same answer for a wrong password and an unknown email', async () => {
    await newBrowser().post('/api/auth/signup', riya);
    const wrong = await newBrowser().post('/api/auth/login', {
      email: riya.email,
      password: 'nope12345',
    });
    const unknown = await newBrowser().post('/api/auth/login', {
      email: 'who@example.com',
      password: 'nope12345',
    });

    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body.error.code).toBe('INVALID_CREDENTIALS');
    expect(unknown.body.error.code).toBe(wrong.body.error.code);
    expect(unknown.body.error.message).toBe(wrong.body.error.message);
  });
});

describe('GET /api/auth/me', () => {
  it('answers 401 NOT_LOGGED_IN without a cookie, and Me without a wedding with one', async () => {
    const browser = newBrowser();
    const none = await browser.get('/api/auth/me');
    expect(none.status).toBe(401);
    expect(none.body.error.code).toBe('NOT_LOGGED_IN');

    await browser.post('/api/auth/signup', riya);
    const me = await browser.get('/api/auth/me');
    expect(me.status).toBe(200);
    expect(me.body).toEqual({
      user: { id: expect.any(String), name: riya.name, email: riya.email, emailVerified: false },
    });
  });

  it('answers 401 once the session record is deleted, the sessionVersion changes, or the user is deleted', async () => {
    const endings = [
      () => sessions().deleteMany({}),
      () => User.updateOne({ email: riya.email }, { $inc: { sessionVersion: 1 } }),
      () => User.deleteOne({ email: riya.email }),
    ];
    for (const end of endings) {
      await User.deleteMany({});
      const browser = newBrowser();
      await browser.post('/api/auth/signup', riya);
      expect((await browser.get('/api/auth/me')).status).toBe(200);
      await end();
      const after = await browser.get('/api/auth/me');
      expect(after.status).toBe(401);
      expect(after.body.error.code).toBe('NOT_LOGGED_IN');
    }
  });
});

describe('POST /api/auth/logout', () => {
  it('answers 204, deletes the session record and clears the cookie', async () => {
    const browser = newBrowser();
    const signedUp = await browser.post('/api/auth/signup', riya);
    const cookie = sessionCookie(signedUp)!.split(';')[0]!;
    expect(await sessions().countDocuments()).toBe(1);

    const res = await browser.post('/api/auth/logout');
    expect(res.status).toBe(204);
    expect(sessionCookie(res)).toMatch(/^mmm\.sid=;.*Expires=Thu, 01 Jan 1970/);
    expect(await sessions().countDocuments()).toBe(0);

    const withOld = await request(createApp()).get('/api/auth/me').set('Cookie', cookie);
    expect(withOld.status).toBe(401);
  });
});

describe('session cookie', () => {
  it('is HttpOnly, SameSite=Lax, Path=/, lasts 30 days, and its record has a TTL index', async () => {
    const res = await newBrowser().post('/api/auth/signup', riya);
    const cookie = sessionCookie(res)!;
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('SameSite=Lax');
    expect(cookie).toContain('Path=/');
    expect(cookie).not.toContain('Secure');
    const expires = new Date(/Expires=([^;]+)/.exec(cookie)![1]!).getTime();
    const thirtyDays = 30 * 24 * 60 * 60 * 1000;
    expect(Math.abs(expires - Date.now() - thirtyDays)).toBeLessThan(60_000);

    const record = await sessions().findOne({});
    expect(Math.abs(new Date(record!.expires as Date).getTime() - expires)).toBeLessThan(60_000);
    const indexes = await sessions().indexes();
    expect(indexes).toContainEqual(
      expect.objectContaining({ key: { expires: 1 }, expireAfterSeconds: 0 }),
    );
  });

  it('is Secure only in production', () => {
    expect(sessionCookieOptions('production').secure).toBe(true);
    expect(sessionCookieOptions('development').secure).toBe(false);
  });
});

describe('rate limits', () => {
  it('blocks the 6th failed login for one email, ignores successful logins, and leaves other emails alone', async () => {
    const browser = newBrowser();
    await browser.post('/api/auth/signup', riya);
    const wrong = { email: riya.email, password: 'nope12345' };

    for (let i = 0; i < 3; i++) {
      expect((await browser.post('/api/auth/login', riya)).status).toBe(200);
    }
    for (let i = 0; i < 5; i++) {
      expect((await browser.post('/api/auth/login', wrong)).status).toBe(401);
    }
    const blocked = await browser.post('/api/auth/login', wrong);
    expect(blocked.status).toBe(429);
    expect(blocked.body.error.code).toBe('RATE_LIMITED');
    expect(Number(blocked.headers['retry-after'])).toBeGreaterThan(14 * 60);
    expect(blocked.body.error.details.retryAfterSeconds).toBe(
      Number(blocked.headers['retry-after']),
    );

    const other = await browser.post('/api/auth/login', {
      email: 'other@example.com',
      password: 'nope12345',
    });
    expect(other.status).toBe(401);
  });

  it('blocks the 11th sign up from one IP in an hour', async () => {
    const browser = newBrowser();
    for (let i = 0; i < 10; i++) {
      expect((await browser.post('/api/auth/signup', {})).status).toBe(400);
    }
    const blocked = await browser.post('/api/auth/signup', riya);
    expect(blocked.status).toBe(429);
    expect(blocked.body.error.code).toBe('RATE_LIMITED');
  });
});
