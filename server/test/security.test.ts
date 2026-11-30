// API tests for the origin check, the security headers and the required settings.
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { connectDb, disconnectDb } from '../src/config/db.js';
import { envSchema } from '../src/config/env.js';
import { ORIGIN } from './helpers.js';

const app = createApp();

beforeAll(async () => {
  await connectDb();
});

afterAll(async () => {
  await disconnectDb();
});

describe('origin check', () => {
  it('refuses a POST from another site or with no Origin, and never checks GET', async () => {
    const evil = await request(app)
      .post('/api/auth/login')
      .set('Origin', 'https://evil.example')
      .send({});
    expect(evil.status).toBe(403);
    expect(evil.body.error.code).toBe('ORIGIN_NOT_ALLOWED');

    const missing = await request(app).post('/api/auth/login').send({});
    expect(missing.status).toBe(403);
    expect(missing.body.error.code).toBe('ORIGIN_NOT_ALLOWED');

    const ours = await request(app).post('/api/auth/login').set('Origin', ORIGIN).send({});
    expect(ours.status).toBe(400);

    const get = await request(app).get('/api/auth/me');
    expect(get.status).toBe(401);
  });
});

describe('request body', () => {
  const login = () => request(app).post('/api/auth/login').set('Origin', ORIGIN);

  it('answers 400 BAD_REQUEST when the body is not sent as JSON', async () => {
    const res = await login()
      .set('Content-Type', 'text/plain')
      .send('{"email":"riya@example.com","password":"secret123"}');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('BAD_REQUEST');
    expect(res.body.error.details).toBeUndefined();
  });

  it('answers 400 BAD_REQUEST when the body is a list', async () => {
    const res = await login().send([{ email: 'riya@example.com', password: 'secret123' }]);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('BAD_REQUEST');
  });

  it('still answers VALIDATION_ERROR for a JSON object with a bad field', async () => {
    const res = await login().send({ email: 'riya@', password: 'secret123' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details).toEqual([
      { field: 'email', message: 'validation.emailInvalid' },
    ]);
  });
});

describe('security headers', () => {
  it('sends helmet headers, and no-store on /api', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['content-security-policy']).toContain("default-src 'self'");
    expect(res.headers['cache-control']).toBe('no-store');
  });
});

describe('settings', () => {
  const valid = {
    MONGODB_URI: 'mongodb://localhost/x',
    BASE_URL: 'http://localhost:5173',
    SESSION_SECRET: 'x'.repeat(32),
  };

  it('refuses to start without SESSION_SECRET or with a short one', () => {
    expect(envSchema.safeParse(valid).success).toBe(true);
    expect(envSchema.safeParse({ ...valid, SESSION_SECRET: undefined }).success).toBe(false);
    expect(envSchema.safeParse({ ...valid, SESSION_SECRET: 'x'.repeat(31) }).success).toBe(false);
    expect(envSchema.safeParse({ ...valid, BASE_URL: undefined }).success).toBe(false);
  });
});
