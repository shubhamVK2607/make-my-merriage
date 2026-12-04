// Service layer of the weddings module (wedding setup, plan setup.md): create a wedding, read it, check an
// address, and find a user's wedding for `GET /api/auth/me`. Business rules only, no HTTP.
// Memberships and albums belong to other modules and are reached only through their services.
import mongoose, { mongo, Types, type ClientSession } from 'mongoose';
import type { createWeddingSchema, Me, SlugCheck, Wedding as WeddingAnswer } from '@mmm/shared';
import {
  isReservedSlug,
  isValidSlug,
  makeSlug,
  SLUG_MAX_LENGTH,
  SLUG_SUGGESTIONS,
  TOKENS,
} from '@mmm/shared';
import type { z } from 'zod';
import { env } from '../../config/env.js';
import { AppError } from '../../lib/errors.js';
import { randomToken } from '../../lib/tokens.js';
import { websiteUrl } from '../../lib/websiteUrl.js';
import type { SessionUser } from '../auth/auth.service.js';
import * as organizersService from '../organizers/organizers.service.js';
import * as photosService from '../photos/photos.service.js';
import { Wedding, type WeddingFields } from './weddings.model.js';

type CreateWeddingData = z.output<typeof createWeddingSchema>;
type WeddingRecord = WeddingFields & { _id: Types.ObjectId; createdAt: Date; updatedAt: Date };

/** How many times a create is tried again after a clash on a server-made slug or photo token. */
const CREATE_TRIES = 3;
/** The longest address text echoed back by the check, so a very long value is not sent back whole. */
const CHECK_ECHO_MAX = 100;

// ---------- Me ----------

/**
 * The wedding this user belongs to, in the shape `GET /api/auth/me` sends, or undefined.
 * Two indexed reads: the membership, then the wedding. A wedding being deleted counts as none.
 */
export async function findWeddingForUser(userId: string): Promise<Me['wedding']> {
  const member = await organizersService.findMembership(userId);
  if (!member) return undefined;
  const wedding = await Wedding.findOne({
    _id: member.weddingId,
    deleteRequestedAt: { $exists: false },
  })
    .select('slug brideName groomName')
    .lean();
  if (!wedding) return undefined;
  return {
    id: wedding._id.toString(),
    slug: wedding.slug,
    role: member.role,
    brideName: wedding.brideName,
    groomName: wedding.groomName,
  };
}

// ---------- The Wedding answer ----------

/** The `Wedding` answer (API document 4). Optional values are left out when missing; no photo token. */
export function toWeddingAnswer(wedding: WeddingRecord): WeddingAnswer {
  const { enabled, firstAfterDays, repeatDays, maxCount } = wedding.reminderSettings;
  return {
    id: wedding._id.toString(),
    brideName: wedding.brideName,
    groomName: wedding.groomName,
    date: wedding.date,
    city: wedding.city,
    ...(wedding.welcomeMessage ? { welcomeMessage: wedding.welcomeMessage } : {}),
    ...(wedding.story ? { story: wedding.story } : {}),
    ...(wedding.tagline ? { tagline: wedding.tagline } : {}),
    theme: wedding.theme,
    slug: wedding.slug,
    websiteUrl: websiteUrl(wedding.slug),
    replyToEmail: wedding.replyToEmail,
    websiteStatus: wedding.websiteStatus,
    ...(wedding.publishedAt ? { publishedAt: wedding.publishedAt.toISOString() } : {}),
    reminderSettings: { enabled, firstAfterDays, repeatDays, maxCount },
    ...(wedding.budgetTotal !== undefined && wedding.budgetTotal !== null
      ? { budgetTotal: wedding.budgetTotal }
      : {}),
    ...(wedding.whatsappTemplate ? { whatsappTemplate: wedding.whatsappTemplate } : {}),
    photos: {
      uploadsOpen: wedding.photoUploadsOpen,
      limit: wedding.photoLimit,
      count: wedding.photoCount,
    },
    createdAt: wedding.createdAt.toISOString(),
    updatedAt: wedding.updatedAt.toISOString(),
  };
}

/** GET /api/wedding. The wedding comes from the login, never from the request. */
export async function getWedding(weddingId: string | undefined): Promise<WeddingAnswer> {
  const wedding = weddingId ? await Wedding.findOne({ _id: weddingId }).lean() : null;
  if (!wedding) throw new AppError('NOT_FOUND', 'You do not have a wedding yet.');
  return toWeddingAnswer(wedding as WeddingRecord);
}

/** The wedding day (`YYYY-MM-DD`), for other modules (the Mithila template uses it as every event's date). */
export async function getWeddingDate(weddingId: string): Promise<string> {
  const wedding = await Wedding.findOne({ _id: weddingId }).select('date').lean();
  if (!wedding) throw new AppError('NOT_FOUND', 'You do not have a wedding yet.');
  return wedding.date;
}

// ---------- Addresses ----------

/** `riya-arjun-27feb-2` gives `riya-arjun-27feb`. */
function slugBase(slug: string): string {
  return slug.replace(/-\d+$/, '') || slug;
}

/** `base-n`, with the base shortened so the result fits in 40 characters. */
function numbered(base: string, n: number): string {
  const suffix = `-${n}`;
  return `${base.slice(0, SLUG_MAX_LENGTH - suffix.length).replace(/-+$/, '')}${suffix}`;
}

/** Of these addresses, the ones nobody uses, in the same order. One query. */
async function freeOf(candidates: string[]): Promise<string[]> {
  const usable = [...new Set(candidates)].filter(isValidSlug);
  const taken = await Wedding.find({ slug: { $in: usable } })
    .select('slug')
    .lean();
  const takenSet = new Set(taken.map((wedding) => wedding.slug));
  return usable.filter((slug) => !takenSet.has(slug));
}

function numberedCandidates(base: string): string[] {
  const list: string[] = [];
  for (let n = 2; n <= SLUG_SUGGESTIONS.tryUpTo; n += 1) list.push(numbered(base, n));
  return list;
}

/** Up to 3 free addresses like the one asked for: `-2`, `-3`, `-4` ... (plan setup.md, answer 3). */
export async function suggestSlugs(slug: string): Promise<string[]> {
  const free = await freeOf(numberedCandidates(slugBase(slug)));
  return free.slice(0, SLUG_SUGGESTIONS.count);
}

/** The first free one of `base`, `base-2`, `base-3` ... Used when POST has no slug. */
async function firstFreeSlug(base: string): Promise<string> {
  const [first] = await freeOf([base, ...numberedCandidates(base)]);
  if (!first) {
    throw new AppError('SLUG_TAKEN', 'This website address is already used.', { suggestions: [] });
  }
  return first;
}

/** GET /api/wedding/slug-check. A value that cannot be an address is answered without a lookup. */
export async function checkSlug(rawSlug: string): Promise<SlugCheck> {
  const slug = rawSlug.slice(0, CHECK_ECHO_MAX);
  const base = { slug, websiteUrl: websiteUrl(slug) };
  if (isReservedSlug(slug)) return { ...base, available: false, reason: 'reserved' };
  if (!isValidSlug(slug)) return { ...base, available: false, reason: 'invalid' };
  if (await Wedding.exists({ slug })) {
    return { ...base, available: false, reason: 'taken', suggestions: await suggestSlugs(slug) };
  }
  return { ...base, available: true };
}

// ---------- Create ----------

/** The keys of a duplicate key error (code 11000), or undefined for any other error. */
function duplicateKeys(err: unknown): string[] | undefined {
  if (!(err instanceof mongo.MongoServerError) || err.code !== 11000) return undefined;
  const pattern = (err as { keyPattern?: Record<string, unknown> }).keyPattern ?? {};
  return Object.keys(pattern);
}

async function saveInTransaction(
  user: SessionUser,
  input: CreateWeddingData,
  slug: string,
): Promise<WeddingRecord> {
  const weddingId = new Types.ObjectId();
  let saved: WeddingRecord | undefined;
  await mongoose.connection.transaction(async (session: ClientSession) => {
    // The membership goes first: a user who already has a wedding fails here, before the slug is looked at.
    await organizersService.addOwner({ weddingId, userId: user.id, session });
    const [wedding] = await Wedding.create(
      [
        {
          _id: weddingId,
          brideName: input.brideName,
          groomName: input.groomName,
          date: input.date,
          city: input.city,
          welcomeMessage: input.welcomeMessage,
          story: input.story,
          tagline: input.tagline,
          theme: input.theme,
          slug,
          replyToEmail: input.replyToEmail ?? user.email,
          photoToken: randomToken(TOKENS.photoTokenLength),
          photoLimit: env.PHOTO_LIMIT_PER_WEDDING,
          createdBy: new Types.ObjectId(user.id),
        },
      ],
      { session },
    );
    await photosService.createGeneralAlbum({ weddingId, session });
    saved = wedding?.toObject() as WeddingRecord | undefined;
  });
  if (!saved) throw new Error('The wedding was not saved.');
  return saved;
}

/**
 * POST /api/wedding. One transaction creates the membership (owner), the wedding (draft) and the General
 * album, so either all three exist or none does (database document 8, plan setup.md 4.4).
 */
export async function createWedding(
  user: SessionUser,
  currentWedding: Me['wedding'],
  input: CreateWeddingData,
): Promise<WeddingAnswer> {
  if (currentWedding) {
    throw new AppError('ALREADY_HAS_WEDDING', 'You already have a wedding.');
  }
  const chosenByUser = input.slug !== undefined;
  if (input.slug !== undefined && isReservedSlug(input.slug)) {
    throw new AppError('SLUG_RESERVED', 'This website address cannot be used.');
  }
  let slug =
    input.slug ?? (await firstFreeSlug(makeSlug(input.brideName, input.groomName, input.date)));

  for (let attempt = 1; ; attempt += 1) {
    try {
      return toWeddingAnswer(await saveInTransaction(user, input, slug));
    } catch (err) {
      const keys = duplicateKeys(err);
      if (!keys) throw err;
      if (keys.includes('userId')) {
        throw new AppError('ALREADY_HAS_WEDDING', 'You already have a wedding.');
      }
      if (keys.includes('slug') && chosenByUser) {
        throw new AppError('SLUG_TAKEN', 'This website address is already used.', {
          suggestions: await suggestSlugs(slug),
        });
      }
      if (attempt >= CREATE_TRIES) throw err;
      // A server-made slug that someone took a moment ago: take the next free one. A clashing photo
      // token: the next try makes a new one.
      if (keys.includes('slug')) slug = await firstFreeSlug(slugBase(slug));
    }
  }
}
