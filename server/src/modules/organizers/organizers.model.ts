// Model layer of the organizers module: the `weddingMembers` collection (database document 4.5).
// Who belongs to which wedding, and as what. Version 1 allows one wedding for each user.
// Other modules reach it only through organizers.service.ts. Invitations (`organizerInvites`) come later.
import { model, Schema, type InferSchemaType } from 'mongoose';
import { ROLES, WEDDING } from '@mmm/shared';

const weddingMemberSchema = new Schema(
  {
    weddingId: { type: Schema.Types.ObjectId, required: true },
    userId: { type: Schema.Types.ObjectId, required: true },
    role: { type: String, required: true, enum: ROLES },
    relationshipLabel: { type: String, trim: true, maxlength: WEDDING.relationshipLabelMaxLength },
    // The owner who added them (for the first owner, themselves).
    addedBy: { type: Schema.Types.ObjectId, required: true },
  },
  {
    strict: true,
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: Record<string, unknown>) => {
        delete ret.__v;
        return ret;
      },
    },
  },
);

// One wedding per user, and finds a user's wedding at login.
weddingMemberSchema.index({ userId: 1 }, { unique: true });
weddingMemberSchema.index({ weddingId: 1, userId: 1 }, { unique: true });
weddingMemberSchema.index({ weddingId: 1, role: 1 });

export type WeddingMemberFields = InferSchemaType<typeof weddingMemberSchema>;

export const WeddingMember = model('WeddingMember', weddingMemberSchema, 'weddingMembers');
