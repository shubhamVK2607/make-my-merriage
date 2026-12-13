// Basic types for API requests and answers (API document section 4).
// Types for each module (Wedding, Event, GuestFamily...) are added here when the module is built.
import type {
  EXPENSE_CATEGORIES,
  ROLES,
  RSVP_STATUSES,
  SIDES,
  TASK_STATUSES,
  THEMES,
  WEBSITE_STATUSES,
} from './constants.js';
import type { ErrorCode } from './errors.js';
import type { z } from 'zod';
import type { loginSchema, signupSchema } from './schemas/auth.js';

/** MongoDB ObjectId as 24-character hex text. */
export type Id = string;
/** A date with no time, for example `2027-02-27`. */
export type DateOnly = string;
/** A 24-hour time, for example `18:00`. */
export type TimeOnly = string;
/** ISO 8601 in UTC with `Z`, for example `2027-01-07T11:02:00Z`. */
export type DateTime = string;
/** Rupees, at most 2 decimals, never negative. */
export type Money = number;

export type Side = (typeof SIDES)[number];
export type Theme = (typeof THEMES)[number];
export type RsvpStatus = (typeof RSVP_STATUSES)[number];
export type Role = (typeof ROLES)[number];
export type TaskStatus = (typeof TASK_STATUSES)[number];
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

/** Every paged list answer (API document 2.3 and 2.5). */
export interface List<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export interface PersonRef {
  id: Id;
  name: string;
}

/** One field problem inside a VALIDATION_ERROR. */
export interface ValidationIssue {
  field: string;
  message: string;
}

/** The body of every error answer (API document 3.1). */
export interface ApiErrorBody {
  error: {
    code: ErrorCode;
    message: string;
    details?: ValidationIssue[] | Record<string, unknown>;
    requestId?: string;
  };
}

// ---------- Account and login (API document sections 4 and 5) ----------

/** Who is logged in. `wedding` is missing until the user has a wedding. */
export interface Me {
  user: { id: Id; name: string; email: string; emailVerified: boolean };
  wedding?: { id: Id; slug: string; role: Role; brideName: string; groomName: string };
}

export type SignupInput = z.input<typeof signupSchema>;
export type LoginInput = z.input<typeof loginSchema>;

// ---------- Wedding setup (API document section 6, plan setup.md section 3) ----------

/** POST /api/wedding. Checked by `createWeddingSchema`. Empty text or `null` means "not set". */
export interface CreateWeddingInput {
  brideName: string;
  groomName: string;
  date: DateOnly;
  city: string;
  /** Default `traditional`. */
  theme?: Theme;
  /** Default: made from the names and the date, with `-2`, `-3` added if taken. */
  slug?: string;
  welcomeMessage?: string | null;
  story?: string | null;
  tagline?: string | null;
  /** Default: the user's email. */
  replyToEmail?: string;
}

export type WebsiteStatus = (typeof WEBSITE_STATUSES)[number];

/** GET /api/wedding and POST /api/wedding. The photo token is never part of it. */
export interface Wedding {
  id: Id;
  brideName: string;
  groomName: string;
  date: DateOnly;
  city: string;
  welcomeMessage?: string;
  story?: string;
  tagline?: string;
  theme: Theme;
  slug: string;
  /** The wedding address: subdomain form when BASE_DOMAIN is set, otherwise path form. */
  websiteUrl: string;
  replyToEmail: string;
  websiteStatus: WebsiteStatus;
  publishedAt?: DateTime;
  reminderSettings: {
    enabled: boolean;
    firstAfterDays: number;
    repeatDays: number;
    maxCount: number;
  };
  budgetTotal?: Money;
  whatsappTemplate?: string;
  photos: { uploadsOpen: boolean; limit: number; count: number };
  createdAt: DateTime;
  updatedAt: DateTime;
}

/**
 * GET /api/wedding/slug-check. `websiteUrl` is the address this slug would have (added by plan setup.md,
 * answer 2), so the screen shows the right form. `suggestions` only come with `taken`.
 */
export interface SlugCheck {
  slug: string;
  available: boolean;
  reason?: 'taken' | 'reserved' | 'invalid';
  suggestions?: string[];
  websiteUrl: string;
}

// ---------- Events and schedules (API document section 8, plan events.md section 3) ----------

export interface ScheduleItem {
  id: Id;
  time: TimeOnly;
  title: string;
  note?: string;
}

/** Families invited to the event and their replies. All 0 until the guests feature exists (plan events.md 2.6). */
export interface EventCounts {
  invitedFamilies: number;
  yes: number;
  no: number;
  pending: number;
  peopleConfirmed: number;
}

export interface Event {
  id: Id;
  name: string;
  date: DateOnly;
  startTime: TimeOnly;
  endTime?: TimeOnly;
  venueName?: string;
  address?: string;
  mapLink?: string;
  description?: string;
  dressCode?: string;
  /** True for template events until date, time or venue is saved (database document 4.7). */
  needsDetails: boolean;
  templateKey?: string;
  /** Always in time order. */
  schedule: ScheduleItem[];
  counts: EventCounts;
  createdAt: DateTime;
  updatedAt: DateTime;
}

/** One schedule item as sent. Checked by `scheduleItemSchema`. */
export interface ScheduleItemInput {
  time: TimeOnly;
  title: string;
  note?: string | null;
}

/** POST /api/events. Checked by `createEventSchema`. Empty text or `null` means "not set". */
export interface EventInput {
  name: string;
  date: DateOnly;
  startTime: TimeOnly;
  endTime?: TimeOnly | null;
  venueName?: string | null;
  address?: string | null;
  mapLink?: string | null;
  description?: string | null;
  dressCode?: string | null;
  schedule?: ScheduleItemInput[];
}

/** PATCH /api/events/:id. Checked by `updateEventSchema`. A missing field is unchanged; `null` clears an optional one. */
export type UpdateEventInput = Partial<EventInput>;

/** POST /api/events/template/mithila. `skipped` lists the template keys that were already in the wedding. */
export interface TemplateResult {
  created: Event[];
  skipped: string[];
}

/**
 * GET /api/config: settings the browser needs. Not listed in the API document (docs/decisions.md). Logged-in
 * users only. `googleMapsEmbedKey` is `null` when the server has no key; the map then stays a picture.
 */
export interface AppConfig {
  googleMapsEmbedKey: string | null;
}

/** GET /health (API document section 14). Not in the standard error shape. */
export type HealthResponse =
  { status: 'ok'; db: 'ok'; time: DateTime } | { status: 'degraded'; db: 'down' };

// ---------- Tasks (API document 13.2) ----------

export interface TaskOwner {
  type: 'user' | 'name';
  userId?: Id;
  name: string;
}

export interface Task {
  id: Id;
  title: string;
  description?: string;
  owner?: TaskOwner;
  status: TaskStatus;
  dueDate?: DateOnly;
  eventId?: Id;
  overdue: boolean;
  daysOverdue?: number;
  completedAt?: DateTime;
  createdBy: PersonRef;
  createdAt: DateTime;
  updatedAt: DateTime;
}

// ---------- Dashboard (API document section 6) ----------

/** A task in the dashboard's "next" list: a `Task` plus the name of its event, for the tag on the row. */
export type DashboardTask = Task & { eventName?: string };

export interface DashboardEvent {
  id: Id;
  name: string;
  date: DateOnly;
  startTime: TimeOnly;
  venueName?: string;
  invitedFamilies: number;
  peopleConfirmed: number;
  /** Families by reply to this event. They add up to `invitedFamilies`. */
  replies: { yes: number; no: number; pending: number };
  /** True when the venue or other key details are missing (shows "Needs venue"). */
  needsDetails: boolean;
}

export interface DashboardSide {
  families: number;
  people: number;
  /** Families on this side that have replied to at least one event. */
  familiesReplied: number;
}

/** GET /api/dashboard. */
export interface Dashboard {
  wedding: {
    brideName: string;
    groomName: string;
    date: DateOnly;
    city: string;
    /** 0 on the wedding day, negative after it. */
    daysLeft: number;
    phase: 'before' | 'today' | 'after';
  };
  checklist: {
    eventsAdded: boolean;
    guestsAdded: boolean;
    invitationsSent: boolean;
    themePicked: boolean;
    websitePublished: boolean;
    budgetSet: boolean;
  };
  events: { total: number; upcoming: DashboardEvent[] };
  guests: {
    families: number;
    people: number;
    peopleConfirmed: number;
    bySide: { bride: DashboardSide; groom: DashboardSide };
    allReplied: number;
    someReplied: number;
    noReply: number;
    noEvents: number;
    lastReply?: { familyName: string; eventName: string; answer: 'yes' | 'no'; at: DateTime };
  };
  invitations: {
    sent: number;
    notSent: number;
    failed: number;
    noEmail: number;
    /** Families that opened their link. */
    opened: number;
    nextReminder?: { at: DateTime; families: number };
  };
  /** `pending` is `todo` plus `inProgress`. */
  tasks: {
    pending: number;
    todo: number;
    inProgress: number;
    overdue: number;
    dueThisWeek: number;
    next: DashboardTask[];
  };
  expenses: {
    budgetTotal?: Money;
    spent: Money;
    remaining?: Money;
    /** Up to 4, biggest first. */
    topCategories: { category: ExpenseCategory; amount: Money }[];
  };
  vendors: { total: number; booked: number; bookedAmount: Money };
  photos: { count: number; limit: number; uploadsOpen: boolean };
  /** `total` is all streams, `visibleStreams` the ones guests can see. */
  live: { visibleStreams: number; total: number };
}
