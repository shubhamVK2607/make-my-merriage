// Option lists, limits and fixed values used by the database, the API and the screens.
// Sources: database document sections 5 and 2, API document section 2, PRD section 14.
// Only the stored values live here. The words shown on screen live in client/src/locales.

// ---------- Short option lists (database document 5.1) ----------

export const SIDES = ['bride', 'groom'] as const;
export const ROLES = ['owner', 'organizer'] as const;
export const THEMES = ['celebration', 'traditional', 'royal'] as const;
export const DEFAULT_THEME = 'traditional' satisfies (typeof THEMES)[number];
export const WEBSITE_STATUSES = ['draft', 'published'] as const;
export const ORGANIZER_INVITE_STATUSES = ['pending', 'accepted', 'cancelled', 'expired'] as const;
export const INVITE_STATUSES = ['notSent', 'sent', 'failed'] as const;
export const RSVP_STATUSES = ['pending', 'yes', 'no'] as const;
/** Who replied or uploaded: used by `repliedByType` and `uploadedByType`. */
export const ACTOR_TYPES = ['guest', 'user'] as const;
export const EMAIL_TYPES = [
  'verifyEmail',
  'resetPassword',
  'organizerInvite',
  'guestInvitation',
  'rsvpReminder',
  'photoDeletionNotice',
] as const;
export const EMAIL_STATUSES = ['queued', 'sending', 'sent', 'failed'] as const;
export const EMAIL_TRIGGERS = ['system', 'auto', 'manual'] as const;
export const TASK_STATUSES = ['todo', 'inProgress', 'done'] as const;
export const VENDOR_STATUSES = ['shortlisted', 'booked', 'cancelled'] as const;
export const PHOTO_SOURCES = ['family', 'photoLink', 'app'] as const;
export const JOB_RUN_STATUSES = ['running', 'succeeded', 'failed'] as const;
export const AUTH_TOKEN_TYPES = ['verifyEmail', 'resetPassword'] as const;

/** Worked out from a family's rsvpSummary (database document 4.8). Not stored. */
export const REPLY_STATUSES = ['noEvents', 'noReply', 'someReplied', 'allReplied'] as const;
/** Invitation status shown to the couple. `noEmail` is not stored (database document 4.8). */
export const INVITE_DISPLAY_STATUSES = ['notSent', 'sent', 'failed', 'noEmail'] as const;

// ---------- Categories (database document 5.2 and 5.3) ----------

export const EXPENSE_CATEGORIES = [
  'venue',
  'catering',
  'decorFlowers',
  'clothesJewellery',
  'photoVideo',
  'panditRituals',
  'musicEntertainment',
  'giftsFavours',
  'transport',
  'invitationsPrinting',
  'makeupMehndi',
  'miscellaneous',
] as const;

export const VENDOR_CATEGORIES = [
  'venue',
  'caterer',
  'decorator',
  'photographer',
  'videographer',
  'makeupArtist',
  'mehndiArtist',
  'pandit',
  'bandDj',
  'tentHouse',
  'transport',
  'invitationPrinter',
  'florist',
  'jeweller',
  'clothesTailor',
  'other',
] as const;

// ---------- Website address (slug) rules (database document 4.4 and 5.4) ----------

export const RESERVED_SLUGS = [
  'www',
  'app',
  'api',
  'login',
  'signup',
  'admin',
  'help',
  'mail',
  'p',
  'g',
  'static',
  'assets',
  'health',
  'jobs',
  'webhooks',
  'support',
  'blog',
  'docs',
] as const;

export const SLUG_MIN_LENGTH = 3;
export const SLUG_MAX_LENGTH = 40;
/** Lowercase letters, digits and hyphens, not starting or ending with a hyphen. */
export const SLUG_PATTERN = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;

// ---------- Tokens (architecture document 7.4) ----------

export const TOKENS = {
  familyPrefixMaxLength: 12,
  familyRandomLength: 8,
  photoTokenLength: 12,
} as const;

// ---------- Count limits (PRD section 14, database document 5.5) ----------

export const LIMITS = {
  ownersPerWedding: 2,
  organizersPerWedding: 10,
  eventsPerWedding: 30,
  scheduleItemsPerEvent: 30,
  familiesPerWedding: 1000,
  membersPerFamily: 50,
  tasksPerWedding: 500,
  expensesPerWedding: 1000,
  vendorsPerWedding: 100,
  liveStreamsPerWedding: 5,
  eventsOnCard: 5,
  /** Default only. The real value is the PHOTO_LIMIT_PER_WEDDING setting. */
  photosPerWedding: 1000,
  photoWarningAt: 900,
  photosPerBatch: 20,
  /** Default only. The real value is the PHOTO_DAILY_LIMIT_PER_DEVICE setting. */
  photosPerDevicePerDay: 100,
  bulkIdsMax: 500,
} as const;

// ---------- Sizes in bytes ----------

export const SIZES = {
  /** Before the phone resizes it (PRD 7.14). */
  originalPhotoMaxBytes: 15 * 1024 * 1024,
  /** After the phone resizes it (API decision 6). */
  storedPhotoMaxBytes: 5_000_000,
  cardImageMaxBytes: 1_500_000,
  requestBodyMax: '1mb',
} as const;

/** Waiting times of the screens, in milliseconds. */
export const TIMING = {
  /** The event page's Google map: if the frame has not loaded this long after it came into view, the picture stays. */
  mapFrameLoadMs: 10_000,
} as const;

// ---------- Times and validity ----------

export const TIME_ZONE = 'Asia/Kolkata';

export const VALIDITY = {
  organizerInviteDays: 7,
  passwordResetMinutes: 60,
  emailVerificationHours: 24,
  uploadLinkMinutes: 10,
  photoViewLinkMinutes: 60,
  manualReminderGapHours: 24,
  reminderStopDaysBeforeEvent: 3,
  photoRetentionDays: 365,
  photoNoticeDaysBefore: 30,
} as const;

// ---------- Reminder settings (PRD 7.9, database document 4.4) ----------

export const REMINDER_DEFAULTS = {
  enabled: true,
  firstAfterDays: 7,
  repeatDays: 7,
  maxCount: 3,
} as const;

export const REMINDER_RANGES = {
  firstAfterDays: { min: 1, max: 30 },
  repeatDays: { min: 1, max: 30 },
  maxCount: { min: 1, max: 5 },
} as const;

// ---------- Money (database document 2, API document 2.6) ----------

export const MONEY = {
  min: 0.01,
  max: 99_999_999,
  decimals: 2,
} as const;

// ---------- Accounts and sessions (PRD 7.1, architecture document 7.1 and 14.1) ----------

export const AUTH = {
  /** The session lasts this long from login. It does not grow with each visit. */
  sessionDays: 30,
  sessionCookieName: 'mmm.sid',
  bcryptCost: 12,
  passwordMinLength: 8,
  /** bcrypt ignores everything after 72 bytes, so longer passwords are refused. */
  passwordMaxBytes: 72,
  /** Only for the strength bar's 4th part (plan auth.md, answer 17). Not a rule. */
  passwordStrongLength: 12,
  nameMaxLength: 80,
  emailMaxLength: 254,
} as const;

// ---------- Rate limits (API document 2.7 and 15) ----------

export const RATE_LIMITS = {
  /** Failed logins only, for one IP and email together. */
  login: { max: 5, windowMinutes: 15 },
  /** Every sign up, for one IP. */
  signup: { max: 10, windowMinutes: 60 },
} as const;

// ---------- Lists (API document 2.5) ----------

export const PAGING = {
  defaultLimit: 50,
  maxLimit: 100,
  photoDefaultLimit: 60,
} as const;

// ---------- Wedding setup (PRD 7.2, database documents 4.4, 4.5 and 4.15, plan setup.md) ----------

export const WEDDING = {
  nameMaxLength: 60,
  cityMaxLength: 80,
  welcomeMessageMaxLength: 500,
  storyMaxLength: 1000,
  taglineMaxLength: 80,
  relationshipLabelMaxLength: 40,
  albumNameMaxLength: 60,
  whatsappTemplateMaxLength: 500,
  /** A wedding date must fall in these years, to catch typing slips (plan setup.md, answer 8). */
  firstYear: 2000,
  lastYear: 2099,
} as const;

/** The name stored for the one General album of every wedding. */
export const GENERAL_ALBUM_NAME = 'General';

/** Free addresses offered when one is taken: `-2`, `-3` ... up to `-tryUpTo`, the first `count` free ones. */
export const SLUG_SUGGESTIONS = {
  count: 3,
  tryUpTo: 20,
} as const;

/** How long the setup screen waits after the last key before it checks the address. */
export const SLUG_CHECK_DEBOUNCE_MS = 400;

// ---------- Dates and times (database document 2) ----------

/** A date with no time: `2027-02-27`. Whether the date really exists is checked by the schemas. */
export const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
/** A 24-hour time: `00:00` to `23:59`. */
export const TIME_PATTERN = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

// ---------- Events and schedules (PRD 7.5, database document 4.7, plan events.md) ----------

export const EVENT = {
  nameMaxLength: 60,
  venueNameMaxLength: 100,
  addressMaxLength: 300,
  mapLinkMaxLength: 500,
  descriptionMaxLength: 500,
  dressCodeMaxLength: 100,
  scheduleTitleMaxLength: 80,
  scheduleNoteMaxLength: 200,
  /** Schedule items shown on an event card in the list; the rest is "+N more". */
  schedulePreviewCount: 3,
} as const;

/** Added to the name of a duplicated event: "Haldi (copy)" (API document 8). A stored value, like "General". */
export const EVENT_COPY_SUFFIX = ' (copy)';
