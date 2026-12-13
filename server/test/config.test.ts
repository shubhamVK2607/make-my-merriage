// GET /api/config, the Google Maps key setting and the frame rule of the content security policy.
// The key used here is made up (test/setup.ts). Nothing in this file prints a real key.
import type { RequestHandler } from 'express';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { connectDb, disconnectDb } from '../src/config/db.js';
import { envSchema } from '../src/config/env.js';
import { createConfigHandler } from '../src/system/config.js';
import { newBrowser, riya } from './helpers.js';

beforeAll(async () => {
  await connectDb();
});

afterAll(async () => {
  await disconnectDb();
});

describe('GET /api/config', () => {
  it('answers 401 when logged out', async () => {
    const res = await request(createApp()).get('/api/config');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('NOT_LOGGED_IN');
    expect(JSON.stringify(res.body)).not.toContain('googleMapsEmbedKey');
  });

  it('gives a logged-in user the key, with no-store', async () => {
    const browser = newBrowser();
    await browser.post('/api/auth/signup', { ...riya, email: 'config@example.com' });
    const res = await browser.get('/api/config');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ googleMapsEmbedKey: 'TEST_ONLY_not_a_real_key' });
    expect(res.headers['cache-control']).toBe('no-store');
  });

  it('answers null when the server has no key', () => {
    let body: unknown;
    const res = { json: (value: unknown) => (body = value) };
    (createConfigHandler(undefined) as RequestHandler)({} as never, res as never, () => undefined);
    expect(body).toEqual({ googleMapsEmbedKey: null });
  });
});

describe('content security policy', () => {
  it('allows frames from https://www.google.com only', async () => {
    const res = await request(createApp()).get('/api/auth/me');
    const csp = String(res.headers['content-security-policy']);
    expect(csp).toContain('frame-src https://www.google.com;');
    expect(csp).not.toContain("frame-src 'none'");
    // Our own pages still cannot be framed, and nothing else was opened.
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("img-src 'self' data:");
    expect(csp).toContain("connect-src 'self'");
    expect(csp).not.toMatch(/\*|google\.com\/\*|googleapis|gstatic/);
  });
});

describe('GOOGLE_MAPS_EMBED_KEY setting', () => {
  const valid = {
    MONGODB_URI: 'mongodb://localhost/x',
    BASE_URL: 'http://localhost:5173',
    SESSION_SECRET: 'x'.repeat(32),
  };

  it('is optional, and an empty value counts as not set', () => {
    expect(envSchema.safeParse(valid).success).toBe(true);
    const blank = envSchema.safeParse({ ...valid, GOOGLE_MAPS_EMBED_KEY: '  ' });
    expect(blank.success && blank.data.GOOGLE_MAPS_EMBED_KEY).toBeUndefined();
  });

  it('accepts a normal key and refuses one with quotes or spaces, without repeating it', () => {
    expect(envSchema.safeParse({ ...valid, GOOGLE_MAPS_EMBED_KEY: 'AIzaSy_abc-123' }).success).toBe(
      true,
    );
    const bad = envSchema.safeParse({ ...valid, GOOGLE_MAPS_EMBED_KEY: '"fake key"' });
    expect(bad.success).toBe(false);
    if (!bad.success) expect(JSON.stringify(bad.error.issues)).not.toContain('fake key');
  });
});
