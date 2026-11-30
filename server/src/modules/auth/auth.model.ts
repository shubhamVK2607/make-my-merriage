// Model layer of the auth module: the `users` collection (database document 4.1).
// Users belong to no single wedding, so these queries have no weddingId. Other modules reach users
// only through auth.service.ts, never through this model.
import { model, Schema, type HydratedDocument, type InferSchemaType } from 'mongoose';
import { AUTH } from '@mmm/shared';

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 1, maxlength: AUTH.nameMaxLength },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: AUTH.emailMaxLength,
      unique: true,
    },
    // bcrypt hash. Never read unless asked for with .select('+passwordHash'), never sent.
    passwordHash: { type: String, required: true, select: false },
    emailVerifiedAt: { type: Date },
    // Copied into the session at login. Adding 1 ends every session of this user.
    sessionVersion: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      validate: { validator: Number.isInteger, message: 'must be a whole number' },
    },
    lastLoginAt: { type: Date },
  },
  {
    strict: true,
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: Record<string, unknown>) => {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      },
    },
  },
);

export type UserFields = InferSchemaType<typeof userSchema>;
export type UserDoc = HydratedDocument<UserFields>;

export const User = model('User', userSchema);
