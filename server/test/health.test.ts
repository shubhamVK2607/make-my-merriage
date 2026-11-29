// API test for GET /health: 200 while the database answers, 503 when it is not connected.
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { connectDb, disconnectDb } from '../src/config/db.js';

describe('GET /health', () => {
  const app = createApp();

  beforeAll(async () => {
    await connectDb();
  });

  afterAll(async () => {
    await disconnectDb();
  });

  it('answers 200 with db ok while the database is up, then 503 once it is down', async () => {
    const up = await request(app).get('/health');
    expect(up.status).toBe(200);
    expect(up.body).toMatchObject({ status: 'ok', db: 'ok' });
    expect(up.body.time).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
    expect(up.headers['x-request-id']).toMatch(/^req_[0-9a-f]{12}$/);

    await disconnectDb();
    const down = await request(app).get('/health');
    expect(down.status).toBe(503);
    expect(down.body).toEqual({ status: 'degraded', db: 'down' });
  });
});
