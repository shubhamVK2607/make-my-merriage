// Model layer of the photos module. For now only the `albums` collection (database document 4.15):
// one album per event plus one General album per wedding. Photos come with the photos feature.
// Other modules reach it only through photos.service.ts. Every query is limited by weddingId.
import { model, Schema, type InferSchemaType } from 'mongoose';
import { WEDDING } from '@mmm/shared';

const wholeNumber = { validator: Number.isInteger, message: 'must be a whole number' };

const albumSchema = new Schema(
  {
    weddingId: { type: Schema.Types.ObjectId, required: true },
    // Missing for the General album.
    eventId: { type: Schema.Types.ObjectId },
    isGeneral: { type: Boolean, required: true, default: false },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: WEDDING.albumNameMaxLength,
    },
    // Changed only with an atomic add or subtract when photos are added or deleted.
    photoCount: { type: Number, required: true, default: 0, min: 0, validate: wholeNumber },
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

// One album per event.
albumSchema.index(
  { weddingId: 1, eventId: 1 },
  { unique: true, partialFilterExpression: { eventId: { $exists: true } } },
);
// One General album per wedding.
albumSchema.index(
  { weddingId: 1 },
  { unique: true, partialFilterExpression: { isGeneral: true }, name: 'weddingId_general_unique' },
);

export type AlbumFields = InferSchemaType<typeof albumSchema>;

export const Album = model('Album', albumSchema, 'albums');
