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
    patch: (path: string, body?: object) => agent.patch(path).set('Origin', ORIGIN).send(body),
    put: (path: string, body?: object) => agent.put(path).set('Origin', ORIGIN).send(body),
    del: (path: string) => agent.delete(path).set('Origin', ORIGIN),
    get: (path: string) => agent.get(path),
  };
}

/** The `mmm.sid=...` part of the Set-Cookie header, or undefined. */
export function sessionCookie(res: Response): string | undefined {
  const cookies = ([] as string[]).concat(res.headers['set-cookie'] ?? []);
  return cookies.find((cookie) => cookie.startsWith('mmm.sid='));
}

let helperUsers = 0;

/** A new logged-in user who owns a wedding (Riya and Arjun, 27 February 2027). */
export async function withWedding(date = '2027-02-27') {
  helperUsers += 1;
  const browser = newBrowser();
  const email = `owner${helperUsers}@example.com`;
  await browser.post('/api/auth/signup', { ...riya, email });
  const created = await browser.post('/api/wedding', {
    brideName: 'Riya',
    groomName: 'Arjun',
    date,
    city: 'Patna',
  });
  if (created.status !== 201) throw new Error(`The test wedding was not created (${created.status})`);
  return { ...browser, email, weddingId: created.body.id as string };
}
