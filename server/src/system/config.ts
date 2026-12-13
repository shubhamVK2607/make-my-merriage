// GET /api/config: the few settings the browser needs. Today only the Google Maps Embed key, which Google makes
// public by design (it is restricted by website in Google Cloud). The server stays the only place that reads
// settings (`env.ts`); the client asks for them once after login. Logged-in users only (set in `app.ts`).
// This endpoint is not in the API document; it is recorded in docs/decisions.md.
import type { RequestHandler } from 'express';
import type { AppConfig } from '@mmm/shared';

export function createConfigHandler(googleMapsEmbedKey: string | undefined): RequestHandler {
  return (_req, res) => {
    const body: AppConfig = { googleMapsEmbedKey: googleMapsEmbedKey ?? null };
    res.json(body);
  };
}
