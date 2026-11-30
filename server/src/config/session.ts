// The login session: an `mmm.sid` cookie that points to a record in the `sessions` collection
// (architecture document 7.1, database document 4.2). The cookie and the record both end 30 days
// after login. Visiting the app does not make the session longer.
import MongoStore from 'connect-mongo';
import session, { type CookieOptions } from 'express-session';
import mongoose from 'mongoose';
import { AUTH } from '@mmm/shared';
import { logger } from '../lib/logger.js';
import { env, type Env } from './env.js';

declare module 'express-session' {
  interface SessionData {
    userId: string;
    /** The user's sessionVersion at login. If the user's number changes, this session ends. */
    sessionVersion: number;
  }
}

const SESSION_SECONDS = AUTH.sessionDays * 24 * 60 * 60;

/** Cookie settings. `secure` (HTTPS only) is on in production, off on http://localhost. */
export function sessionCookieOptions(nodeEnv: Env['NODE_ENV']): Required<
  Pick<CookieOptions, 'httpOnly' | 'path' | 'maxAge'>
> & {
  sameSite: 'lax';
  secure: boolean;
} {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: nodeEnv === 'production',
    path: '/',
    maxAge: SESSION_SECONDS * 1000,
  };
}

/**
 * Session records keep the end date set at login. By default express-session moves the end date
 * forward on every visit ("touch"), which would make the record outlive the cookie. Skipping it also
 * saves a database write per request.
 */
class FixedExpiryStore extends MongoStore {
  override touch(...args: Parameters<MongoStore['touch']>): void {
    args[2]?.(null);
  }
}

/** Waits for our one Mongoose connection, so the store never opens a second one. */
function connectedClient(): Promise<ReturnType<typeof mongoose.connection.getClient>> {
  const connection = mongoose.connection;
  if (connection.readyState === mongoose.ConnectionStates.connected) {
    return Promise.resolve(connection.getClient());
  }
  return new Promise((resolve) => {
    connection.once('connected', () => resolve(connection.getClient()));
  });
}

export function createSessionMiddleware() {
  const store = new FixedExpiryStore({
    clientPromise: connectedClient(),
    collectionName: 'sessions',
    ttl: SESSION_SECONDS,
    // A TTL index on `expires` deletes ended sessions by itself.
    autoRemove: 'native',
  });
  // Log a store that cannot start (for example the TTL index fails) instead of crashing.
  store.collectionP.catch((err: unknown) => logger.error({ err }, 'Session store could not start'));

  return session({
    name: AUTH.sessionCookieName,
    secret: env.SESSION_SECRET,
    store,
    resave: false,
    saveUninitialized: false,
    rolling: false,
    cookie: sessionCookieOptions(env.NODE_ENV),
  });
}
