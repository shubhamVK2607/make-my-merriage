// Service layer of the photos module. Business rules only, no HTTP. Other modules reach albums only through
// this file. For now it holds what wedding setup and events need: the General album (made with the wedding), and
// one album per event, made, renamed and removed together with its event (database document 4.15).
// Every call runs inside the caller's transaction and every query includes weddingId.
import type { ClientSession, Types } from 'mongoose';
import { GENERAL_ALBUM_NAME } from '@mmm/shared';
import { Album } from './photos.model.js';

/** Creates the wedding's one General album, inside the caller's transaction (database document 4.15). */
export async function createGeneralAlbum({
  weddingId,
  session,
}: {
  weddingId: Types.ObjectId;
  session: ClientSession;
}): Promise<void> {
  await Album.create([{ weddingId, isGeneral: true, name: GENERAL_ALBUM_NAME }], { session });
}

/** One album for each new event, named like the event. */
export async function createEventAlbums({
  weddingId,
  events,
  session,
}: {
  weddingId: Types.ObjectId;
  events: { id: Types.ObjectId; name: string }[];
  session: ClientSession;
}): Promise<void> {
  if (events.length === 0) return;
  await Album.insertMany(
    events.map((event) => ({ weddingId, eventId: event.id, isGeneral: false, name: event.name })),
    { session },
  );
}

/** The event album follows the event's name. */
export async function renameEventAlbum({
  weddingId,
  eventId,
  name,
  session,
}: {
  weddingId: Types.ObjectId;
  eventId: Types.ObjectId;
  name: string;
  session: ClientSession;
}): Promise<void> {
  await Album.updateOne({ weddingId, eventId }, { $set: { name } }, { session });
}

/**
 * Removes the album of a deleted event. Until photos can be uploaded every album has 0 photos.
 * TODO(photos feature): first move this album's photos to the General album and update both albums' counts
 * (database document 6.1), then delete the album.
 */
export async function removeEventAlbum({
  weddingId,
  eventId,
  session,
}: {
  weddingId: Types.ObjectId;
  eventId: Types.ObjectId;
  session: ClientSession;
}): Promise<void> {
  await Album.deleteOne({ weddingId, eventId }, { session });
}
