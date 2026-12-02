// Service layer of the photos module. Business rules only, no HTTP. Other modules reach albums only through
// this file. For now it holds what wedding setup needs: the General album, made with the wedding.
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
