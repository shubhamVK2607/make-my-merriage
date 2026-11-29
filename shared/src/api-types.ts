// Basic types for API requests and answers (API document section 4).
// Types for each module (Wedding, Event, GuestFamily...) are added here when the module is built.
import type { ROLES, RSVP_STATUSES, SIDES, THEMES } from './constants.js';
import type { ErrorCode } from './errors.js';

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

/** GET /health (API document section 14). Not in the standard error shape. */
export type HealthResponse =
  { status: 'ok'; db: 'ok'; time: DateTime } | { status: 'degraded'; db: 'down' };
