// Starts the server: checks settings, connects to the database, then listens.
// If the database cannot be reached the process stops (database document 13.1).
import { createApp } from './app.js';
import { connectDb, disconnectDb } from './config/db.js';
import { env } from './config/env.js';
import { initModels } from './config/models.js';
import { logger } from './lib/logger.js';

async function main() {
  await connectDb();
  logger.info('Connected to MongoDB');
  // Indexes first, so unique rules hold from the first request (plan setup.md 4.4).
  await initModels();

  const server = createApp().listen(env.PORT, () => {
    logger.info(`Server listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });

  const shutdown = (signal: string) => {
    logger.info(`${signal} received, shutting down`);
    server.close(() => {
      void disconnectDb().finally(() => process.exit(0));
    });
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main().catch((err: unknown) => {
  logger.fatal({ err }, 'The server could not start');
  process.exit(1);
});
