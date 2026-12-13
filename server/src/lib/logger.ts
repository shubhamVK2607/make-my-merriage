// The pino logger: structured JSON logs. Personal data and secrets are redacted (architecture document 14.1).
import { pino } from 'pino';
import { env } from '../config/env.js';

const levels = { development: 'debug', test: 'silent', production: 'info' } as const;

export const logger = pino({
  level: levels[env.NODE_ENV],
  redact: {
    paths: [
      'req.headers.cookie',
      'res.headers["set-cookie"]',
      'req.headers.authorization',
      'req.headers["x-job-secret"]',
      '*.password',
      '*.passwordHash',
      '*.token',
      '*.email',
      '*.phone',
      // The Google Maps key is public by design, but it never goes into logs.
      '*.googleMapsEmbedKey',
      '*.GOOGLE_MAPS_EMBED_KEY',
    ],
    censor: '[redacted]',
  },
});
