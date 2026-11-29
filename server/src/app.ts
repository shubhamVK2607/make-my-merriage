// Builds the Express app: request logging, the JSON reader, /health, the /api area and errors.
// In production it also serves the built client files, with every other address falling back
// to index.html so React Router can show the right page (architecture document 4 and 8.2).
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express, { type Express } from 'express';
import { SIZES } from '@mmm/shared';
import { env } from './config/env.js';
import { logger } from './lib/logger.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFound } from './middleware/notFound.js';
import { requestLogger } from './middleware/requestLogger.js';
import { health } from './system/health.js';

const clientDist = fileURLToPath(new URL('../../client/dist', import.meta.url));

export function createApp(): Express {
  const app = express();
  app.disable('x-powered-by');

  app.use(requestLogger);
  app.use(express.json({ limit: SIZES.requestBodyMax }));

  app.get('/health', health);

  const api = express.Router();
  api.use((_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });
  // Module routes are mounted here as each feature is built.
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
