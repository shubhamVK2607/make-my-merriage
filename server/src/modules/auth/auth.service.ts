// Service layer of the auth module: sign up, log in, and "who is this session". Business rules only, no HTTP.
// Other modules read users only through this file.
import bcrypt from 'bcrypt';
import { isValidObjectId, mongo } from 'mongoose';
import type { loginSchema, Me, signupSchema } from '@mmm/shared';
import { AUTH } from '@mmm/shared';
import type { z } from 'zod';
import { AppError } from '../../lib/errors.js';
import { findWeddingForUser } from '../weddings/weddings.service.js';
import { User, type UserDoc } from './auth.model.js';

/** The logged-in user as the rest of the server sees it. Never contains the password hash. */
export interface SessionUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  sessionVersion: number;
}

/** What sign up and log in give back: the user for the session, and the `Me` answer. */
export interface LoggedIn {
  user: SessionUser;
  me: Me;
}

/**
 * A fixed bcrypt hash (cost 12) of a random text nobody knows. For an unknown email we still
 * compare against it, so the answer takes as long as for a wrong password.
 */
const DUMMY_HASH = '$2b$12$uRo6Ffmii9s1kvP6dVKCTOMvD8cv9J31Heq9mqizGtvI.WRrkg4ke';

function toSessionUser(user: UserDoc): SessionUser {
  return {
    id: user.id as string,
    name: user.name,
    email: user.email,
    emailVerified: Boolean(user.emailVerifiedAt),
    sessionVersion: user.sessionVersion,
  };
}

/** The `Me` answer (API document section 4). `wedding` is left out when there is none. */
export function buildMe(user: SessionUser, wedding?: Me['wedding']): Me {
  const { id, name, email, emailVerified } = user;
  return wedding
    ? { user: { id, name, email, emailVerified }, wedding }
    : { user: { id, name, email, emailVerified } };
}

async function loggedIn(user: UserDoc): Promise<LoggedIn> {
  const sessionUser = toSessionUser(user);
  return { user: sessionUser, me: buildMe(sessionUser, await findWeddingForUser(sessionUser.id)) };
}

export async function signup(input: z.output<typeof signupSchema>): Promise<LoggedIn> {
  const passwordHash = await bcrypt.hash(input.password, AUTH.bcryptCost);
  try {
    const user = await User.create({
      name: input.name,
      email: input.email,
      passwordHash,
      lastLoginAt: new Date(),
    });
    return await loggedIn(user);
  } catch (err) {
    // The unique email index also catches two sign ups with the same email at the same moment.
    if (err instanceof mongo.MongoServerError && err.code === 11000) {
      throw new AppError('EMAIL_EXISTS', 'An account with this email already exists.');
    }
    throw err;
  }
}

/** Same error, same message and about the same time for an unknown email and a wrong password. */
export async function login(input: z.output<typeof loginSchema>): Promise<LoggedIn> {
  const user = await User.findOne({ email: input.email }).select('+passwordHash');
  const matches = await bcrypt.compare(input.password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !matches) {
    throw new AppError('INVALID_CREDENTIALS', 'That email or password is not right.');
  }
  user.lastLoginAt = new Date();
  await user.save();
  return loggedIn(user);
}

/**
 * The user and wedding behind a session, or undefined when the session no longer counts:
 * the user was deleted, or their sessionVersion changed (log out of all devices, later).
 */
export async function getSessionUser(
  userId: string,
  sessionVersion: number | undefined,
): Promise<{ user: SessionUser; wedding: Me['wedding'] } | undefined> {
  if (!isValidObjectId(userId)) return undefined;
  const user = await User.findById(userId);
  if (!user || user.sessionVersion !== sessionVersion) return undefined;
  const sessionUser = toSessionUser(user);
  return { user: sessionUser, wedding: await findWeddingForUser(sessionUser.id) };
}
