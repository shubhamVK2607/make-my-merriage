// Builds the Express app: security headers, request logging, the JSON reader, /health, the /api area
// (origin check, sessions, module routes) and errors.
// In production it also serves the built client files, with every other address falling back
// to index.html so React Router can show the right page (architecture document 4 and 8.2).
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express, { type Express } from 'express';
import { SIZES } from '@mmm/shared';
import { env } from './config/env.js';
import { createSessionMiddleware } from './config/session.js';
import { logger } from './lib/logger.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFound } from './middleware/notFound.js';
import { requireAuth } from './middleware/requireAuth.js';
import { originCheck } from './middleware/originCheck.js';
import { createRateLimiters } from './middleware/rateLimit.js';
import { requestLogger } from './middleware/requestLogger.js';
import { securityHeaders } from './middleware/securityHeaders.js';
import { createAuthRouter } from './modules/auth/auth.routes.js';
import { createEventsRouter } from './modules/events/events.routes.js';
import { createWeddingsRouter } from './modules/weddings/weddings.routes.js';
import { createConfigHandler } from './system/config.js';
import { health } from './system/health.js';

const clientDist = fileURLToPath(new URL('../../client/dist', import.meta.url));

export function createApp(): Express {
  const app = express();
  app.disable('x-powered-by');
  // On Render, HTTPS ends at one proxy in front of us. This lets Express see the real visitor IP
  // (for rate limits) and know the request was HTTPS (needed for the secure cookie).
  if (env.NODE_ENV === 'production') app.set('trust proxy', 1);

  app.use(securityHeaders(env.NODE_ENV, env.BASE_URL));
  app.use(requestLogger);
  app.use(express.json({ limit: SIZES.requestBodyMax }));

  app.get('/health', health);

  const limiters = createRateLimiters();
  const api = express.Router();
  api.use((_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });
  api.use(originCheck());
  // Sessions are only for /api. Static files and /health never touch them.
  api.use(createSessionMiddleware());
  // Settings the browser needs (not in the API document, see docs/decisions.md). Logged-in users only.
  api.get('/config', requireAuth, createConfigHandler(env.GOOGLE_MAPS_EMBED_KEY));
  // Module routes are mounted here as each feature is built.
  api.use('/auth', createAuthRouter(limiters));
  api.use('/wedding', createWeddingsRouter());
  api.use('/events', createEventsRouter());
  api.use(notFound);
  app.use('/api', api);

  if (env.NODE_ENV === 'production') {
    if (existsSync(clientDist)) {
      app.use(express.static(clientDist, { index: false }));
      app.use((req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          next();
          return;
        }
        res.setHeader('Cache-Control', 'no-cache');
        res.sendFile('index.html', { root: clientDist });
      });
    } else {
      logger.warn({ clientDist }, 'Client build not found. Run `npm run build` first.');
    }
  }

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
