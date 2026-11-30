// The one Mongoose connection for the whole server (database document 13.1).
// The server does not start if the database cannot be reached.
import mongoose from 'mongoose';
import { env } from './env.js';

// Every model checks its rules on updates too, not only on creates (database document 9).
mongoose.set('runValidators', true);

export async function connectDb(uri: string = env.MONGODB_URI): Promise<void> {
  await mongoose.connect(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    retryWrites: true,
  });
}

export async function disconnectDb(): Promise<void> {
  await mongoose.disconnect();
}

/** True when the database answers a ping. Used by GET /health. */
export async function pingDb(): Promise<boolean> {
  try {
    const db = mongoose.connection.db;
    if (mongoose.connection.readyState !== mongoose.ConnectionStates.connected || !db) return false;
    await db.admin().ping();
    return true;
  } catch {
    return false;
  }
}
