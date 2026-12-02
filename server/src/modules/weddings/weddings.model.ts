// Model layer of the weddings module: the `weddings` collection (database document 4.4).
// One record per wedding, holding the settings that exist once per wedding.
// The `card` object is added with the digital card feature (plan setup.md, decisions).
import { model, Schema, type InferSchemaType } from 'mongoose';
import {
  DEFAULT_THEME,
  MONEY,
  REMINDER_DEFAULTS,
  REMINDER_RANGES,
  SLUG_MAX_LENGTH,
  SLUG_MIN_LENGTH,
  SLUG_PATTERN,
  THEMES,
  TOKENS,
  WEBSITE_STATUSES,
  WEDDING,
} from '@mmm/shared';

const wholeNumber = { validator: Number.isInteger, message: 'must be a whole number' };
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

const reminderSettingsSchema = new Schema(
  {
    enabled: { type: Boolean, required: true, default: REMINDER_DEFAULTS.enabled },
    firstAfterDays: {
      type: Number,
      required: true,
      default: REMINDER_DEFAULTS.firstAfterDays,
      min: REMINDER_RANGES.firstAfterDays.min,
      max: REMINDER_RANGES.firstAfterDays.max,
      validate: wholeNumber,
    },
    repeatDays: {
      type: Number,
      required: true,
      default: REMINDER_DEFAULTS.repeatDays,
      min: REMINDER_RANGES.repeatDays.min,
      max: REMINDER_RANGES.repeatDays.max,
      validate: wholeNumber,
    },
    maxCount: {
      type: Number,
      required: true,
      default: REMINDER_DEFAULTS.maxCount,
      min: REMINDER_RANGES.maxCount.min,
      max: REMINDER_RANGES.maxCount.max,
      validate: wholeNumber,
    },
  },
  { _id: false },
);

const weddingSchema = new Schema(
  {
    brideName: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: WEDDING.nameMaxLength,
    },
    groomName: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: WEDDING.nameMaxLength,
    },
    // Date only, `YYYY-MM-DD`. A past date is allowed.
    date: { type: String, required: true, match: DATE_ONLY },
    city: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: WEDDING.cityMaxLength,
    },
    welcomeMessage: { type: String, trim: true, maxlength: WEDDING.welcomeMessageMaxLength },
    story: { type: String, trim: true, maxlength: WEDDING.storyMaxLength },
    tagline: { type: String, trim: true, maxlength: WEDDING.taglineMaxLength },
    theme: { type: String, required: true, enum: THEMES, default: DEFAULT_THEME },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      minlength: SLUG_MIN_LENGTH,
      maxlength: SLUG_MAX_LENGTH,
      match: SLUG_PATTERN,
    },
    replyToEmail: { type: String, required: true, trim: true, lowercase: true },
    websiteStatus: { type: String, required: true, enum: WEBSITE_STATUSES, default: 'draft' },
    publishedAt: { type: Date },
    reminderSettings: { type: reminderSettingsSchema, required: true, default: () => ({}) },
    budgetTotal: { type: Number, min: 0, max: MONEY.max },
    whatsappTemplate: { type: String, trim: true, maxlength: WEDDING.whatsappTemplateMaxLength },
    // The shared photo link and QR code. Never sent in the Wedding answer.
    photoToken: {
      type: String,
      required: true,
      minlength: TOKENS.photoTokenLength,
      maxlength: TOKENS.photoTokenLength,
    },
    photoUploadsOpen: { type: Boolean, required: true, default: true },
    // Set by the service from the PHOTO_LIMIT_PER_WEDDING setting.
    photoLimit: { type: Number, required: true, min: 0, validate: wholeNumber },
    // Changed only through atomic steps (database document 8).
    photoCount: { type: Number, required: true, default: 0, min: 0, validate: wholeNumber },
    photosNoticeSentAt: { type: Date },
    photosPurgedAt: { type: Date },
    deleteRequestedAt: { type: Date },
    createdBy: { type: Schema.Types.ObjectId, required: true },
  },
  {
    strict: true,
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: Record<string, unknown>) => {
        delete ret.__v;
        delete ret.photoToken;
        return ret;
      },
    },
  },
);

weddingSchema.index({ slug: 1 }, { unique: true });
weddingSchema.index({ photoToken: 1 }, { unique: true });
// The daily job finds weddings due for photo notices and deletion.
weddingSchema.index({ date: 1 });
// The cleanup job finds weddings to delete.
weddingSchema.index(
  { deleteRequestedAt: 1 },
  { partialFilterExpression: { deleteRequestedAt: { $exists: true } } },
);

export type WeddingFields = InferSchemaType<typeof weddingSchema>;

export const Wedding = model('Wedding', weddingSchema, 'weddings');
