// Model layer of the events module: the `events` collection (database document 4.7). One record per event, with its
// schedule stored inside (at most 30 items, always read with the event). Every query is limited by weddingId.
// The end-after-start rule needs both times, so the service checks it (after merging a PATCH with the stored values).
import { model, Schema, type InferSchemaType } from 'mongoose';
import { DATE_ONLY_PATTERN, EVENT, LIMITS, TIME_PATTERN } from '@mmm/shared';

const optionalText = (max: number) => ({ type: String, trim: true, minlength: 1, maxlength: max });

const scheduleItemSchema = new Schema(
  {
    time: { type: String, required: true, match: TIME_PATTERN },
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: EVENT.scheduleTitleMaxLength,
    },
    note: optionalText(EVENT.scheduleNoteMaxLength),
  },
  // Each item keeps its own `_id`, so the screen can edit or delete one item.
  { strict: true },
);

const eventSchema = new Schema(
  {
    weddingId: { type: Schema.Types.ObjectId, required: true },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: EVENT.nameMaxLength,
    },
    // Date only, `YYYY-MM-DD`. Times are `HH:mm`, 24-hour.
    date: { type: String, required: true, match: DATE_ONLY_PATTERN },
    startTime: { type: String, required: true, match: TIME_PATTERN },
    endTime: { type: String, match: TIME_PATTERN },
    venueName: optionalText(EVENT.venueNameMaxLength),
    address: optionalText(EVENT.addressMaxLength),
    mapLink: { ...optionalText(EVENT.mapLinkMaxLength), match: /^https?:\/\//i },
    description: optionalText(EVENT.descriptionMaxLength),
    dressCode: optionalText(EVENT.dressCodeMaxLength),
    // True for template events until the user saves a date, time or venue.
    needsDetails: { type: Boolean, required: true, default: false },
    // For template events, for example `mithila.v2.haldiMehndi`. Stops the same template event being added twice.
    templateKey: { type: String, trim: true },
    schedule: {
      type: [scheduleItemSchema],
      default: [],
      validate: {
        validator: (items: unknown[]) => items.length <= LIMITS.scheduleItemsPerEvent,
        message: `at most ${LIMITS.scheduleItemsPerEvent} schedule items`,
      },
    },
    createdBy: { type: Schema.Types.ObjectId, required: true },
    updatedBy: { type: Schema.Types.ObjectId, required: true },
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

// The events list in order, and the dashboard's upcoming events.
eventSchema.index({ weddingId: 1, date: 1, startTime: 1 });
// One event per template entry in a wedding. Unique (plan events.md, answer 11), only when the key exists.
eventSchema.index(
  { weddingId: 1, templateKey: 1 },
  { unique: true, partialFilterExpression: { templateKey: { $exists: true } } },
);

export type EventFields = InferSchemaType<typeof eventSchema>;

export const Event = model('Event', eventSchema, 'events');
