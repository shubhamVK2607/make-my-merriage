// GET /health: pings the database. 200 when it answers, 503 when it does not (API document section 14).
// It is outside /api and not in the standard error shape, so uptime monitors can read it simply.
import type { RequestHandler } from 'express';
import type { HealthResponse } from '@mmm/shared';
import { pingDb } from '../config/db.js';

export const health: RequestHandler = async (_req, res) => {
  const dbOk = await pingDb();
  res.setHeader('Cache-Control', 'no-store');
  if (dbOk) {
    const body: HealthResponse = {
      status: 'ok',
      db: 'ok',
      time: new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'),
    };
    res.status(200).json(body);
  } else {
    const body: HealthResponse = { status: 'degraded', db: 'down' };
    res.status(503).json(body);
  }
};
