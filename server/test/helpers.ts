// Small helpers for API tests: a fresh app (so rate limits start at zero) and an agent that keeps
// cookies like a browser and sends our own Origin on changing requests.
import request, { type Response } from 'supertest';
import { createApp } from '../src/app.js';

/** The same value test/setup.ts puts in BASE_URL. */
export const ORIGIN = 'http://localhost:3000';

export const riya = { name: 'Riya Sharma', email: 'riya@example.com', password: 'secret123' };

export function newBrowser() {
  const agent = request.agent(createApp());
  return {
    agent,
    post: (path: string, body?: object) => agent.post(path).set('Origin', ORIGIN).send(body),
    get: (path: string) => agent.get(path),
  };
}

/** The `mmm.sid=...` part of the Set-Cookie header, or undefined. */
export function sessionCookie(res: Response): string | undefined {
  const cookies = ([] as string[]).concat(res.headers['set-cookie'] ?? []);
  return cookies.find((cookie) => cookie.startsWith('mmm.sid='));
}
