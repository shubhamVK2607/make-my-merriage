// Service layer of the organizers module (owners and organizers of a wedding). Business rules only, no HTTP.
// Other modules read and write memberships only through this file. For now it holds what wedding setup
// needs: adding the first owner, and finding a user's membership. Invitations come with the organizers feature.
import { Types, type ClientSession } from 'mongoose';
import type { Role } from '@mmm/shared';
import { WeddingMember } from './organizers.model.js';

/**
 * Adds the user as an owner of the wedding, inside the caller's transaction. A user who already belongs to
 * a wedding makes the unique `userId` index fail with a duplicate key error, which the caller turns into
 * ALREADY_HAS_WEDDING.
 */
export async function addOwner({
  weddingId,
  userId,
  session,
}: {
  weddingId: Types.ObjectId;
  userId: string;
  session: ClientSession;
}): Promise<void> {
  const user = new Types.ObjectId(userId);
  await WeddingMember.create([{ weddingId, userId: user, role: 'owner', addedBy: user }], {
    session,
  });
}

/** The wedding this user belongs to and their role there, or undefined. One indexed read. */
export async function findMembership(
  userId: string,
): Promise<{ weddingId: string; role: Role } | undefined> {
  const member = await WeddingMember.findOne({ userId: new Types.ObjectId(userId) })
    .select('weddingId role')
    .lean();
  return member ? { weddingId: member.weddingId.toString(), role: member.role } : undefined;
}
