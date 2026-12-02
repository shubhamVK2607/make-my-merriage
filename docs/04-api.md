# Make My Marriage – API Design Document

*Version 1.0 draft · 25 November 2026 · Companion to PRD v1.1, System Architecture Document v1.0 and Database Design Document v1.0 · Status: Ready for review*

## 1. Purpose and scope

This document defines every HTTP endpoint of the Version 1 API: who may call it, what it accepts, what it returns, which errors it can give, and what happens behind the scenes. It turns the endpoint summary in section 5.7 of the System Architecture Document into a full specification.

**Who it is for.** You, and the AI tool that writes the code. Each endpoint row can be given to the AI as a complete instruction for one route, together with the conventions in section 2 and the shared types in section 4.

**Refinements to the architecture document.** Where this document differs from section 5.7, the difference is deliberate and listed here.

| # | Refinement | Reason |
| --- | --- | --- |
| 1 | Photo routes are made consistent: `/albums`, `/uploads` and `/confirm` under each of the three bases (family link, photo link, planning app) | Easier for the client to share code |
| 2 | New endpoints: `GET /api/site/:slug`, `GET /api/p/:photoToken`, `PUT /api/wedding/address`, `POST /api/auth/resend-verification`, `GET /api/emails/status`, `POST /api/emails/:id/retry`, `GET /api/guests/:id/whatsapp-text`, `GET /api/events/:id/guests.csv`, `POST /api/card/image-confirm` | They were implied by the PRD but missing from the summary |
| 3 | Error answers include a `requestId` | The request can be found in the logs |
| 4 | The reminder history endpoint is dropped. Reminders appear in `GET /api/emails` | One history for all emails |

**Out of scope.** Version 2 features, a public API for other developers, and WebSockets.

## 2. Conventions

### 2.1 Basics

| Topic | Rule |
| --- | --- |
| Base path | `/api`. The health check is `/health` (outside `/api`) |
| Versioning | None in Version 1, because only our own app calls the API. A public API would later use `/api/v2` |
| Format | JSON in UTF-8. Bodies need `Content-Type: application/json`. Maximum body size 1 MB. Two endpoints return a CSV file, one returns a calendar file and one returns an image |
| Style | REST. Plural nouns. `GET` reads, `POST` creates or runs an action, `PUT` replaces or sets a whole value, `PATCH` changes some fields, `DELETE` removes |
| Wedding scope | Planning routes never contain a wedding ID. The wedding comes from the logged-in user’s membership (architecture document, section 7.3) |
| Language | Messages are in English. The client must act on `code`, never on `message` |
| Time zone | “Today” and “has this event passed” use India Standard Time |

### 2.2 Ways to prove who you are

| Label | Proof | Used by | Browser origin check |
| --- | --- | --- | --- |
| **Public** | Nothing | Sign up, login, invite details, public site page | Yes, for changing requests |
| **User** | Session cookie `mmm.sid` | Any logged-in person | Yes |
| **Member** | Session cookie, and the user belongs to a wedding as owner or organizer | Planning routes | Yes |
| **Owner** | Session cookie, and the user is an owner of the wedding | Owner-only routes | Yes |
| **Guest** | A family token in the path (`:token`) | Guest page routes | Yes |
| **Photo** | A photo token in the path (`:photoToken`) | Photo link routes | Yes |
| **Job** | Header `x-job-secret` | The daily job | No (server to server) |
| **Signature** | The email provider’s signature headers | The email webhook | No (server to server) |

The origin check rejects any `POST`, `PUT`, `PATCH` or `DELETE` whose `Origin` header is not our own site, with `403 ORIGIN_NOT_ALLOWED`.

### 2.3 Response shapes

| Case | Status | Body |
| --- | --- | --- |
| Read one | 200 | The object itself, with no wrapper |
| Read a list | 200 | `{ items, total, page, limit }`, plus extra totals where a list says so |
| Create | 201 | The created object |
| Change with `PATCH` or `PUT` | 200 | The changed object |
| Delete | 204 | No body |
| Action (send, publish, regenerate and so on) | 200 | A small result object, defined per endpoint |
| Started in the background | 202 | A small result object |
| Any error | 4xx or 5xx | The error body (section 3) |

### 2.4 Request rules

- Text values are trimmed. Empty text counts as missing.
- **Unknown fields are removed** from bodies and query strings, not rejected.
- **`PATCH` rule.** A field that is left out is unchanged. For an optional field, sending `null` clears it. Required fields cannot be `null`.
- **Confirm flags.** Where a change would destroy data (reducing family size below its replies, untick an event that has replies, deleting more than one thing), the first call is refused with a `422` code and the numbers involved. The client shows a warning, then repeats the call with the named flag set to `true`.
- **Bulk calls** accept at most 500 IDs.
- All IDs in a request must belong to the caller’s wedding. Otherwise the answer is `404 NOT_FOUND` (architecture document, section 7.3).

### 2.5 Lists

| Parameter | Meaning |
| --- | --- |
| `page` | Starts at 1. Default 1 |
| `limit` | Default 50, maximum 100. Photo lists default to 60 |
| `sort` | A field name, or the name with a leading minus for descending, for example `-createdAt`. Each list names its allowed fields. An unknown field is a `VALIDATION_ERROR` |
| `q` | Search text, where a list supports it |
| Filters | Named per list. A filter with several values uses commas, for example `status=yes,no` |

Lists that cannot exceed 100 records (events, live streams, albums, organizers) return everything and ignore `page` and `limit`. They still use the `{ items }` shape.

### 2.6 Formats

| Value | Format | Example |
| --- | --- | --- |
| ID | 24-character hex text | `65f1a2b3c4d5e6f708192a3b` |
| Date only | `YYYY-MM-DD` | `2027-02-27` |
| Time only | `HH:mm`, 24-hour | `18:00` |
| Date and time | ISO 8601 in UTC with `Z` | `2027-01-07T11:02:00Z` |
| Money | A number in rupees with at most 2 decimals, never negative | `420000.5` |
| Missing optional values | Left out of the response. Never `null` or empty text |  |
| Options | Short lowercase text from `shared/src/constants.ts` | `bride`, `inProgress` |

### 2.7 Headers

| Header | Direction | Meaning |
| --- | --- | --- |
| `X-Request-Id` | Response | The ID of the request, also in logs and in error bodies |
| `Cache-Control: no-store` | Response | On every `/api` answer, except the public card image |
| `Retry-After` | Response | Seconds to wait, on a `429` |
| `RateLimit-*` | Response | Standard rate limit headers from `express-rate-limit` |
| `x-job-secret` | Request | The job secret (job route only) |

### 2.8 Repeating a request

| Method | Safe to repeat |
| --- | --- |
| `GET`, `PUT`, `DELETE` | Yes. The same call again gives the same result. Deleting something already gone still returns `204` |
| `PATCH` | Yes, if it sets values |
| `POST` that creates | No. Repeating creates another record, except where an endpoint says it is protected |
| Emails | Protected: every email has a unique key, so a repeated send never sends the same email twice |
| RSVP | `PUT`, so a repeated reply just saves the same value |

## 3. Errors

### 3.1 Error body

```
{ "error": {
    "code": "RSVP_COUNT_TOO_HIGH",
    "message": "The count cannot be more than 5.",
    "details": { "max": 5 },
    "requestId": "req_8f2c1d" } }
```

`details` is optional. For `VALIDATION_ERROR` it is a list of `{ field, message }`. For other errors it is a small object with the numbers or names the screen needs.

### 3.2 Error codes

| Code | Status | Meaning |
| --- | --- | --- |
| `BAD_REQUEST` | 400 | Not valid JSON, wrong content type, or a malformed path value |
| `VALIDATION_ERROR` | 400 | A field is missing or in the wrong shape. `details` lists the fields |
| `NOT_LOGGED_IN` | 401 | No valid session |
| `INVALID_CREDENTIALS` | 401 | Wrong email or password, or wrong current password |
| `JOB_SECRET_INVALID` | 401 | The job secret is missing or wrong |
| `SIGNATURE_INVALID` | 401 | The webhook signature is wrong |
| `NOT_ALLOWED` | 403 | Logged in, but this role cannot do this |
| `EMAIL_NOT_VERIFIED` | 403 | The action needs a verified email (sending guest emails) |
| `ORIGIN_NOT_ALLOWED` | 403 | The request did not come from our own site |
| `NOT_FOUND` | 404 | No such record in this wedding |
| `LINK_INVALID` | 404 | A guest or photo token or a site address is wrong, deleted or replaced |
| `INVITE_INVALID` | 404 | An organizer invitation token is wrong or cancelled |
| `TOKEN_INVALID` | 404 | A reset or verification token is wrong or used |
| `EMAIL_EXISTS` | 409 | An account with this email already exists |
| `SLUG_TAKEN` | 409 | The website address is used. `details.suggestions` has free ones |
| `ALREADY_HAS_WEDDING` | 409 | The user already belongs to a wedding |
| `MEMBER_EXISTS` | 409 | That person is already an owner or organizer here |
| `INVITE_ALREADY_PENDING` | 409 | A pending invitation for this email exists |
| `SLUG_RESERVED` | 422 | The address is a reserved word |
| `LIMIT_REACHED` | 422 | A count limit would be passed. `details` has `resource` and `limit` |
| `USER_IN_OTHER_WEDDING` | 422 | That email belongs to someone in another wedding |
| `INVITE_EXPIRED` | 422 | The organizer invitation is older than 7 days |
| `TOKEN_EXPIRED` | 422 | The reset or verification link has expired |
| `LAST_OWNER` | 422 | The last owner cannot leave or be removed |
| `CONFIRM_MISMATCH` | 422 | The typed confirmation does not match |
| `WEBSITE_NOT_PUBLISHED` | 422 | The action needs the website to be Published |
| `NO_EMAIL` | 422 | The family has no email address |
| `YOUTUBE_LINK_INVALID` | 422 | The pasted link is not a usable YouTube address |
| `EVENT_NOT_FOUND` | 422 | An event ID inside a body is not in this wedding |
| `MEMBERS_BELOW_REPLIES` | 422 | Lowering family size would reduce Yes counts. `details.maxYes` is the largest count. Repeat with `confirmReduceReplies: true` |
| `REPLIES_WOULD_BE_LOST` | 422 | Removing events would delete replies. `details.count` has the number. Repeat with `confirmRemoveReplies: true` |
| `RSVP_COUNT_TOO_HIGH` | 422 | The count is more than the family size. `details.max` |
| `RSVP_LOCKED` | 422 | The event date has passed |
| `EVENT_NOT_INVITED` | 422 | The family is not invited to that event |
| `REMINDER_TOO_SOON` | 422 | A manual reminder was sent in the last 24 hours (single family only) |
| `PHOTO_LIMIT_REACHED` | 422 | The wedding has no room for these photos |
| `PHOTO_UPLOADS_PAUSED` | 422 | Guest uploads are paused |
| `PHOTO_INVALID` | 422 | A photo is the wrong type or size, or was not uploaded |
| `UPLOAD_EXPIRED` | 422 | An upload ID is older than 10 minutes |
| `JOB_ALREADY_RUNNING` | 409 | The daily job is already running or has run today |
| `RATE_LIMITED` | 429 | Too many requests. See `Retry-After` |
| `SERVER_ERROR` | 500 | Our mistake. Logged with the request ID |
| `NOT_READY` | 503 | The health check found the database unavailable |

## 4. Shared types

These types are written in TypeScript style, and live in `shared/src/api-types.ts`. Inputs are checked by the Zod schemas in `shared/src/schemas`. A `?` means the field may be missing.

```
type Id = string;          // 24-character hex
type DateOnly = string;    // 2027-02-27
type TimeOnly = string;    // 18:00
type DateTime = string;    // 2027-01-07T11:02:00Z
type Money = number;       // rupees
type Side = 'bride' | 'groom';
type Theme = 'celebration' | 'traditional' | 'royal';
type RsvpStatus = 'pending' | 'yes' | 'no';
type Role = 'owner' | 'organizer';

interface List<T> { items: T[]; total: number; page: number; limit: number; }

interface Me {
  user: { id: Id; name: string; email: string; emailVerified: boolean };
  wedding?: { id: Id; slug: string; role: Role; brideName: string; groomName: string };
}

interface Wedding {
  id: Id; brideName: string; groomName: string; date: DateOnly; city: string;
  welcomeMessage?: string; story?: string; tagline?: string;
  theme: Theme; slug: string; websiteUrl: string;
  replyToEmail: string; websiteStatus: 'draft' | 'published'; publishedAt?: DateTime;
  reminderSettings: { enabled: boolean; firstAfterDays: number; repeatDays: number; maxCount: number };
  budgetTotal?: Money; whatsappTemplate?: string;
  photos: { uploadsOpen: boolean; limit: number; count: number };
  createdAt: DateTime; updatedAt: DateTime;
}

interface RsvpSummary {
  invited: number; yes: number; no: number; pending: number;
  peopleConfirmed: number; lastRepliedAt?: DateTime;
}

interface PersonRef { id: Id; name: string; }
```

`websiteUrl` is the wedding address worked out from the settings: the subdomain form when `BASE_DOMAIN` is set, otherwise the path form (architecture document, section 8.1).

## 5. Account and login (`auth`)

```
interface SignupInput { name: string /* 1-80 */; email: string; password: string /* 8+, a letter and a number */ }
interface LoginInput { email: string; password: string }
interface ForgotInput { email: string }
interface ResetInput { token: string; password: string }
interface VerifyInput { token: string }
interface UpdateMeInput { name?: string; currentPassword?: string; newPassword?: string }
interface DeleteAccountInput { password: string }
```

| Method and path | Access | Input | Success | Errors and notes |
| --- | --- | --- | --- | --- |
| `POST /api/auth/signup` | Public | `SignupInput` | 201 `Me`, and the session cookie is set | `EMAIL_EXISTS`, `VALIDATION_ERROR`, `RATE_LIMITED`. Queues the verification email |
| `POST /api/auth/login` | Public | `LoginInput` | 200 `Me`, and the cookie is set | `INVALID_CREDENTIALS` (same answer for unknown email and wrong password), `RATE_LIMITED`. A new session ID is created on every login |
| `POST /api/auth/logout` | User | none | 204 | Ends this session |
| `POST /api/auth/logout-all` | User | none | 204 | Adds 1 to the user’s `sessionVersion`, so every session, including this one, ends |
| `POST /api/auth/forgot` | Public | `ForgotInput` | 204 always | Never says whether the email exists. Queues the reset email if it does. `RATE_LIMITED` |
| `POST /api/auth/reset` | Public | `ResetInput` | 204 | `TOKEN_INVALID`, `TOKEN_EXPIRED`. Ends all sessions of that user |
| `POST /api/auth/verify-email` | Public | `VerifyInput` | 204 | `TOKEN_INVALID`, `TOKEN_EXPIRED` |
| `POST /api/auth/resend-verification` | User | none | 204 | Does nothing if already verified. `RATE_LIMITED` |
| `GET /api/auth/me` | User | none | 200 `Me` | `NOT_LOGGED_IN`. The screen calls this on load to know who is logged in and which wedding |
| `PATCH /api/auth/me` | User | `UpdateMeInput` | 200 `Me` | `INVALID_CREDENTIALS` if `currentPassword` is wrong. A `newPassword` needs `currentPassword` |
| `POST /api/auth/delete-account` | User | `DeleteAccountInput` | 204 | `INVALID_CREDENTIALS`, `LAST_OWNER` (see database document, section 6.1) |

## 6. Wedding, settings and dashboard (`weddings`)

```
interface CreateWeddingInput {
  brideName: string;           // 1-60
  groomName: string;           // 1-60
  date: DateOnly;
  city: string;                // 1-80
  theme?: Theme;               // default 'traditional'
  slug?: string;               // default: made from names and date
  welcomeMessage?: string | null;   // up to 500
  story?: string | null;            // up to 1000
  tagline?: string | null;          // up to 80
  replyToEmail?: string;       // default: the user's email
}

interface UpdateWeddingInput {   // every field optional
  brideName?: string; groomName?: string; date?: DateOnly; city?: string; theme?: Theme;
  welcomeMessage?: string | null; story?: string | null; tagline?: string | null;
  replyToEmail?: string; whatsappTemplate?: string | null;   // up to 500
  reminderSettings?: { enabled?: boolean; firstAfterDays?: number; repeatDays?: number; maxCount?: number };
}

interface SlugCheck { slug: string; available: boolean; reason?: 'taken' | 'reserved' | 'invalid'; suggestions?: string[]; }

interface Dashboard {
  wedding: { brideName: string; groomName: string; date: DateOnly; city: string; daysLeft: number; phase: 'before' | 'today' | 'after' };
  checklist: { eventsAdded: boolean; guestsAdded: boolean; invitationsSent: boolean;
               themePicked: boolean; websitePublished: boolean; budgetSet: boolean };
  events: { total: number; upcoming: { id: Id; name: string; date: DateOnly; startTime: TimeOnly;
           venueName?: string; invitedFamilies: number; peopleConfirmed: number;
           replies: { yes: number; no: number; pending: number };   // families, adds up to invitedFamilies
           needsDetails: boolean }[] };                              // true when the venue is missing
  guests: { families: number; people: number; peopleConfirmed: number;
            bySide: { bride: { families: number; people: number; familiesReplied: number };
                      groom: { families: number; people: number; familiesReplied: number } };
            allReplied: number; someReplied: number; noReply: number; noEvents: number;
            lastReply?: { familyName: string; eventName: string; answer: 'yes' | 'no'; at: DateTime } };
  invitations: { sent: number; notSent: number; failed: number; noEmail: number;
                 opened: number;                                     // families that opened their link
                 nextReminder?: { at: DateTime; families: number } };
  tasks: { pending: number; todo: number; inProgress: number; overdue: number; dueThisWeek: number;
           next: (Task & { eventName?: string })[] };                // pending = todo + inProgress; next = 5
  expenses: { budgetTotal?: Money; spent: Money; remaining?: Money;
              topCategories: { category: ExpenseCategory; amount: Money }[] };   // up to 4, biggest first
  vendors: { total: number; booked: number; bookedAmount: Money };
  photos: { count: number; limit: number; uploadsOpen: boolean };
  live: { visibleStreams: number; total: number };                   // total = all streams
}
```

| Method and path | Access | Input | Success | Errors and notes |
| --- | --- | --- | --- | --- |
| `POST /api/wedding` | User with no wedding | `CreateWeddingInput` | 201 `Wedding` | `ALREADY_HAS_WEDDING`, `SLUG_TAKEN`, `SLUG_RESERVED`, `VALIDATION_ERROR`. One transaction creates the wedding, the owner membership and the General album. The website starts as `draft`. If `slug` is left out, the server makes one like `riya-arjun-27feb` and adds `-2`, `-3` if taken |
| `GET /api/wedding` | Member | none | 200 `Wedding` | `NOT_FOUND` if the user has no wedding |
| `PATCH /api/wedding` | Member | `UpdateWeddingInput` | 200 `Wedding` | `VALIDATION_ERROR`. Changing the date does not change the address. Organizers can use this, but it has no address or publish fields |
| `GET /api/wedding/slug-check?slug=` | User | query `slug` | 200 `SlugCheck` | The client builds the suggested slug itself with the shared `makeSlug()` and uses this to check it |
| `PUT /api/wedding/address` | Owner | `{ slug }` | 200 `Wedding` | `SLUG_TAKEN`, `SLUG_RESERVED`, `VALIDATION_ERROR`. Old guest addresses with the old slug stop working |
| `POST /api/wedding/publish` | Owner | `{ published: boolean }` | 200 `Wedding` | Sets `websiteStatus` and `publishedAt`. The screen warns when there are no events, but the call does not fail |
| `POST /api/wedding/delete` | Owner | `{ confirmName: string }` | 202 `{ deleteRequestedAt }` | `CONFIRM_MISMATCH`. Guest pages stop at once and the job removes the data (database document, section 6.2). `confirmName` must equal `brideName & groomName` as shown on the screen (for example, Riya and Arjun) |
| `GET /api/dashboard` | Member | none | 200 `Dashboard` | Built from the grouped queries in database document, section 7.2. `daysLeft` is 0 on the day and negative after |
| `GET /api/preview/:familyId` | Member | path `familyId` | 200 `GuestPage` | The guest page as that family sees it. It never marks the link as opened. `NOT_FOUND` |

## 7. Organizers (`organizers`)

```
interface Member { userId: Id; name: string; email?: string; role: Role; relationshipLabel?: string; addedAt: DateTime; }
interface OrganizerInvite { id: Id; name: string; email: string; role: Role;
  status: 'pending' | 'accepted' | 'cancelled' | 'expired'; expiresAt: DateTime; invitedAt: DateTime; }
interface InviteDetails { brideName: string; groomName: string; name: string; role: Role; expiresAt: DateTime; }

interface InviteOrganizerInput { name: string /* 1-80 */; email: string; role?: Role /* default 'organizer' */;
  relationshipLabel?: string /* up to 40 */; }
```

| Method and path | Access | Input | Success | Errors and notes |
| --- | --- | --- | --- | --- |
| `GET /api/organizers` | Member | none | 200 `{ members: Member[]; invites: OrganizerInvite[] }` | Owners get emails and pending invites. For organizers `email` is left out and `invites` is empty |
| `POST /api/organizers/invites` | Owner | `InviteOrganizerInput` | 201 `OrganizerInvite` | `INVITE_ALREADY_PENDING`, `MEMBER_EXISTS`, `USER_IN_OTHER_WEDDING`, `LIMIT_REACHED` (10 organizers, 2 owners), `RATE_LIMITED` (20 a day). Queues the invitation email (valid 7 days) |
| `POST /api/organizers/invites/:id/resend` | Owner | none | 200 `OrganizerInvite` | New token and new 7-day expiry. `NOT_FOUND` |
| `DELETE /api/organizers/invites/:id` | Owner | none | 204 | Cancels a pending invite |
| `GET /api/organizers/invites/by-token/:token` | Public | path `token` | 200 `InviteDetails` | `INVITE_INVALID`, `INVITE_EXPIRED`. Shows who invited them before sign up |
| `POST /api/organizers/accept` | User | `{ token }` | 200 `Me` | `INVITE_INVALID`, `INVITE_EXPIRED`, `ALREADY_HAS_WEDDING`. The invite token proves the invitation, so the account email may differ |
| `PATCH /api/organizers/:userId` | Owner | `{ relationshipLabel?: string or null }` | 200 `Member` | `NOT_FOUND` |
| `DELETE /api/organizers/:userId` | Owner | none | 204 | `LAST_OWNER` if it is the last owner. Access ends at once. Their tasks keep their name as text |
| `POST /api/organizers/leave` | Member | none | 204 | `LAST_OWNER`. Leaving works as removal |

## 8. Events and schedules (`events`)

```
interface ScheduleItem { id: Id; time: TimeOnly; title: string; note?: string; }
interface EventCounts { invitedFamilies: number; yes: number; no: number; pending: number; peopleConfirmed: number; }

interface Event {
  id: Id; name: string; date: DateOnly; startTime: TimeOnly; endTime?: TimeOnly;
  venueName?: string; address?: string; mapLink?: string; description?: string; dressCode?: string;
  needsDetails: boolean; templateKey?: string;
  schedule: ScheduleItem[];
  counts: EventCounts;
  createdAt: DateTime; updatedAt: DateTime;
}

interface ScheduleItemInput { time: TimeOnly; title: string /* 1-80 */; note?: string | null /* up to 200 */; }

interface EventInput {
  name: string /* 1-60 */; date: DateOnly; startTime: TimeOnly; endTime?: TimeOnly | null;
  venueName?: string | null /* 100 */; address?: string | null /* 300 */;
  mapLink?: string | null /* http or https, 500 */; description?: string | null /* 500 */;
  dressCode?: string | null /* 100 */;
  schedule?: ScheduleItemInput[];   // up to 30
}

interface EventGuestRow {
  family: { id: Id; familyName: string; side: Side; members: number };
  rsvp: { status: RsvpStatus; count: number; repliedAt?: DateTime };
}
```

| Method and path | Access | Input | Success | Errors and notes |
| --- | --- | --- | --- | --- |
| `GET /api/events` | Member | none | 200 `{ items: Event[] }` in date and time order | Not paged (at most 30). Each event includes `counts` from one grouped query |
| `POST /api/events` | Member | `EventInput` | 201 `Event` | `LIMIT_REACHED` (30 events), `VALIDATION_ERROR` (end before start, bad map link). Creates the event’s album in the same step |
| `GET /api/events/:id` | Member | none | 200 `Event` | `NOT_FOUND` |
| `PATCH /api/events/:id` | Member | partial `EventInput` | 200 `Event` | If `schedule` is sent it replaces the whole schedule. Saving date, time or venue sets `needsDetails` to false. Renaming also renames the album |
| `PUT /api/events/:id/schedule` | Member | `{ items: ScheduleItemInput[] }` | 200 `Event` | The items are saved in time order. At most 30 |
| `DELETE /api/events/:id` | Member | none | 204 | Also removes its invitations and updates every affected family summary. Photos move to General (database document, section 6.1). The screen has already warned about replies |
| `POST /api/events/:id/duplicate` | Member | none | 201 `Event` | Copies details and schedule, named like “Haldi (copy)”. `LIMIT_REACHED` |
| `POST /api/events/template/mithila` | Member | none | 201 `{ created: Event[]; skipped: string[] }` | Events already added from the template are skipped (listed by `templateKey`). Created events have `needsDetails` true. `LIMIT_REACHED` |
| `GET /api/events/:id/guests` | Member | query `status` (yes, no, pending), `side`, `q`, `sort` (`familyName`, `-familyName`, `repliedAt`, `-repliedAt`), `page`, `limit` | 200 `List<EventGuestRow>` | Families invited to this event with their reply |
| `GET /api/events/:id/guests.csv` | Member | same filters | 200 `text/csv` | Columns: family, side, members, reply, people coming, phone. Opens as a download |

## 9. Guest families (`guests`)

```
interface InvitationRef { eventId: Id; status: RsvpStatus; count: number; }

interface GuestFamily {
  id: Id; familyName: string; greetingOverride?: string; side: Side; members: number;
  phone?: string; email?: string; note?: string;
  link: string; linkToken: string;
  inviteStatus: 'notSent' | 'sent' | 'failed' | 'noEmail';   // 'noEmail' when the family has no email
  inviteSentAt?: DateTime; inviteError?: string; firstOpenedAt?: DateTime;
  remindersStopped: boolean; reminderCount: number; lastReminderAt?: DateTime;
  replyStatus: 'noEvents' | 'noReply' | 'someReplied' | 'allReplied';
  rsvpSummary: RsvpSummary;
  invitations: InvitationRef[];
  createdBy: PersonRef; createdAt: DateTime; updatedAt: DateTime;
  warnings?: { code: 'DUPLICATE_PHONE' | 'DUPLICATE_EMAIL'; familyId: Id; familyName: string }[];  // only on create and change
}

interface FamilyInput {
  familyName: string /* 1-60 */; greetingOverride?: string | null /* 80 */; side: Side;
  members: number /* 1-50 */; phone?: string | null; email?: string | null; note?: string | null /* 300 */;
  eventIds?: Id[];             // create only
  confirmReduceReplies?: boolean;   // change only
}

interface GuestListTotals { families: number; people: number;
  bySide: { bride: { families: number; people: number }; groom: { families: number; people: number } } }

interface BulkInput {
  ids: Id[];                   // 1 to 500
  action: 'addToEvent' | 'removeFromEvent' | 'changeSide' | 'delete' | 'sendInvitation' | 'sendReminder';
  eventId?: Id; side?: Side; confirmRemoveReplies?: boolean; resend?: boolean;
}
interface BulkResult { affected: number; skipped: number; skippedReasons?: Record<string, number>;
  queued?: number; sentNow?: number; waiting?: number; }

interface GridRow { id: Id; familyName: string; side: Side; members: number; eventIds: Id[]; }
```

Phone numbers are accepted with spaces, dashes or a leading plus, and are saved as a plus sign and digits. A 10-digit Indian number gets `+91` in front. `replyStatus` is worked out from `rsvpSummary` (database document, section 4.8).

| Method and path | Access | Input | Success | Errors and notes |
| --- | --- | --- | --- | --- |
| `GET /api/guests` | Member | query `q`, `side`, `eventId`, `eventStatus` (yes, no or pending, needs `eventId`), `replyStatus`, `inviteStatus`, `sort` (`familyName`, `-familyName`, `createdAt`, `-createdAt`, `members`, `-members`), `page`, `limit` | 200 `List<GuestFamily>` plus `totals: GuestListTotals` for the filtered result | `VALIDATION_ERROR`. `q` matches the stored search text |
| `POST /api/guests` | Member | `FamilyInput` | 201 `GuestFamily` | `LIMIT_REACHED` (1,000), `EVENT_NOT_FOUND`, `VALIDATION_ERROR`. Creates the link token, one invitation for each `eventIds` entry (all `pending`) and the summary. Possible duplicates come back as `warnings`, but the family is saved |
| `GET /api/guests/:id` | Member | none | 200 `GuestFamily` | `NOT_FOUND` |
| `PATCH /api/guests/:id` | Member | partial `FamilyInput` (no `eventIds`) | 200 `GuestFamily` | `MEMBERS_BELOW_REPLIES` unless `confirmReduceReplies` is true, in which case Yes counts above the new size are lowered to it |
| `DELETE /api/guests/:id` | Member | none | 204 | Deletes the family, its invitations and its email history in one transaction. The link stops working at once |
| `PUT /api/guests/:id/events` | Member | `{ eventIds: Id[]; confirmRemoveReplies?: boolean }` | 200 `GuestFamily` | Sets the full list of events. New ones start `pending`, removed ones are deleted. `REPLIES_WOULD_BE_LOST` (`details.count`) unless the flag is true, `EVENT_NOT_FOUND` |
| `GET /api/guests/grid` | Member | query `q`, `side`, `replyStatus`, `inviteStatus`, `page`, `limit` | 200 `{ events: { id; name; date }[]; items: GridRow[]; total; page; limit }` | Data for the invitation grid. A cell is changed with `PUT /api/guests/:id/events` or a bulk call |
| `POST /api/guests/bulk` | Member | `BulkInput` | 200 `BulkResult` | `EVENT_NOT_FOUND`, `REPLIES_WOULD_BE_LOST`, and for the send actions `WEBSITE_NOT_PUBLISHED` and `EMAIL_NOT_VERIFIED`. Each action runs the same code as its single-family endpoint. Families that cannot be processed are counted in `skipped` with a reason |
| `POST /api/guests/:id/regenerate-link` | Member | none | 200 `{ link; linkToken }` | The old link stops working at once. Clears `firstOpenedAt` |
| `PUT /api/guests/:id/rsvp/:eventId` | Member | `{ status: RsvpStatus; count?: number }` | 200 `GuestFamily` | Records a reply for the family (for example after a phone call). `EVENT_NOT_INVITED`, `RSVP_COUNT_TOO_HIGH`. Saved as replied by a user. Unlike guests, members can still set it after the event date |
| `GET /api/guests/:id/whatsapp-text?type=` | Member | `type`: `invite` (default) or `reminder` | 200 `{ text: string }` | The ready message with the personal link from the wedding’s template. A reminder lists only the pending events |
| `GET /api/guests/export.csv` | Member | the same filters as the list | 200 `text/csv` | One row per family with a column for each event’s reply, and the note. Opens as a download |

## 10. Invitations, reminders and email history (`invitations`, `reminders`)

```
interface SendResult {
  queued: number; sentNow: number; waiting: number;      // waiting = held for tomorrow by the daily cap
  skippedNoEmail: number; skippedAlreadySent?: number;
  skippedTooSoon?: number; skippedNothingPending?: number;
}
interface EmailRecord {
  id: Id; type: 'guestInvitation' | 'rsvpReminder' | 'organizerInvite' | 'photoDeletionNotice';
  familyId?: Id; familyName?: string; to: string; subject: string;
  status: 'queued' | 'sending' | 'sent' | 'failed'; trigger: 'auto' | 'manual' | 'system';
  sentAt?: DateTime; error?: string; createdAt: DateTime;
}
interface EmailStatus { sentToday: number; dailyCap: number; queued: number; failed: number; }
interface EmailPreview { subject: string; html: string; text: string; }
```

| Method and path | Access | Input | Success | Errors and notes |
| --- | --- | --- | --- | --- |
| `POST /api/invitations/send` | Member | `{ familyIds?: Id[]; all?: boolean; resend?: boolean }` with exactly one of `familyIds` (1 to 500) or `all` | 200 `SendResult` | `WEBSITE_NOT_PUBLISHED`, `EMAIL_NOT_VERIFIED`, `NO_EMAIL` (when one family was asked for and it has no email), `RATE_LIMITED` (10 an hour). Families already sent are skipped unless `resend` is true. Emails are queued, then sent now up to today’s cap. The rest wait for the daily job |
| `POST /api/invitations/preview` | Member | `{ familyId?: Id }` | 200 `EmailPreview` | Shows what a family would receive. Without `familyId` it uses sample data |
| `POST /api/invitations/test` | Member | `{ familyId?: Id }` | 200 `{ sentTo: string }` | Sends a copy to the logged-in user’s own email. Counts toward the daily cap. `EMAIL_NOT_VERIFIED` |
| `POST /api/reminders/send` | Member | `{ familyIds?: Id[]; all?: boolean }` (`all` means every family with a pending reply) | 200 `SendResult` | `WEBSITE_NOT_PUBLISHED`, `EMAIL_NOT_VERIFIED`, `REMINDER_TOO_SOON` (one family asked for and a manual reminder went in the last 24 hours), `NO_EMAIL`. In a many-family call, such families are counted in the `skipped` fields |
| `GET /api/emails` | Member | query `familyId`, `type`, `status`, `sort` (`-createdAt` default, `createdAt`), `page`, `limit` | 200 `List<EmailRecord>` | Email history for the whole wedding or one family. Reminders are here too |
| `GET /api/emails/status` | Member | none | 200 `EmailStatus` | For the “5 waiting for tomorrow” message. `sentToday` counts the whole product, because the provider’s cap is for the whole account |
| `POST /api/emails/:id/retry` | Member | none | 200 `EmailRecord` | Puts a failed email back in the queue. `NOT_FOUND`. `BAD_REQUEST` if the email is not failed |

## 11. Guest page (`guestPage`, `rsvp`)

These routes are used by the guest page and need no login. The family token is the key.

```
interface GuestEvent {
  id: Id; name: string; date: DateOnly; startTime: TimeOnly; endTime?: TimeOnly;
  venueName?: string; address?: string; mapLink?: string; description?: string;
  schedule: { time: TimeOnly; title: string; note?: string }[];
  rsvp: { status: RsvpStatus; count: number };
  locked: boolean;          // the event date has passed
}

interface GuestPage {
  state: 'ready' | 'notLive';
  preview?: boolean;        // true when opened from the couple's Preview as guest
  completed: boolean;       // the wedding date has passed
  wedding: { brideName: string; groomName: string; theme: Theme; date?: DateOnly; city?: string;
             welcomeMessage?: string; story?: string; tagline?: string };
  family?: { greeting: string; members: number; remindersStopped: boolean };
  events?: GuestEvent[];
  live?: { id: Id; title: string; youtubeId: string; note?: string }[];
  photos?: { enabled: boolean; uploadsOpen: boolean };
}

interface SitePublic { state: 'invitationOnly'; wedding: { brideName: string; groomName: string; theme: Theme } }

interface RsvpInput { eventId: Id; status: 'yes' | 'no'; count?: number }   // count 1 to family size, needed for yes
interface RsvpAllInput { status: 'yes' | 'no'; count?: number }
```

When `state` is `notLive`, only the names and theme are returned, so a Draft wedding reveals no event data. In the `ready` state the response is built from a fixed list of allowed fields, so a new database field never leaks by accident (architecture document, section 7.5).

| Method and path | Access | Input | Success | Errors and notes |
| --- | --- | --- | --- | --- |
| `GET /api/site/:slug` | Public | path `slug` | 200 `SitePublic` | `LINK_INVALID`. For the plain wedding address. Returns only the names and theme. `RATE_LIMITED` (60 a minute for each IP) |
| `GET /api/guest/:token` | Guest | optional query `slug` | 200 `GuestPage` | `LINK_INVALID` for a wrong, deleted or replaced token, a wedding being deleted, or a `slug` that does not match the token’s wedding. The first `ready` answer saves `firstOpenedAt`. `RATE_LIMITED` (60 a minute for each IP) |
| `PUT /api/guest/:token/rsvp` | Guest | `RsvpInput` | 200 `{ eventId; rsvp: { status; count } }` | `WEBSITE_NOT_PUBLISHED`, `EVENT_NOT_INVITED`, `RSVP_LOCKED`, `RSVP_COUNT_TOO_HIGH`, `VALIDATION_ERROR` (Yes without a count). Saves the reply, then rebuilds the family summary. `RATE_LIMITED` (30 a minute for each token) |
| `PUT /api/guest/:token/rsvp/all` | Guest | `RsvpAllInput` | 200 `{ events: { eventId: Id; rsvp: { status; count } }[]; skippedLocked: Id[] }` | Same answers to every invited event that is not locked. `RSVP_COUNT_TOO_HIGH`, `WEBSITE_NOT_PUBLISHED` |
| `POST /api/guest/:token/stop-reminders` | Guest | none | 204 | Sets `remindersStopped` on the family |
| `GET /api/guest/:token/calendar/:eventId.ics` | Guest | path `eventId` | 200 `text/calendar`, sent as a download | `NOT_FOUND` if the family is not invited. The file has the event name, date and time in India Standard Time, the venue, address and description. It never contains the personal link |

## 12. Photos (`photos`)

The same photo service sits behind three bases. The rules are the same for all three, except where the table says otherwise.

```
interface Album { id: Id; name: string; eventId?: Id; isGeneral: boolean; photoCount: number; }

interface Photo {                 // all three links are valid for 1 hour
  id: Id; albumId: Id; thumbUrl: string; url: string; downloadUrl: string;
  width: number; height: number; uploaderName?: string; uploadedAt: DateTime;
}

interface PhotoLinkInfo { brideName: string; groomName: string; theme: Theme; enabled: boolean; uploadsOpen: boolean; }

interface UploadRequest { albumId: Id; files: { sizeBytes: number }[] /* 1 to 20 */; uploaderName?: string /* 40 */; }
interface UploadTicket { uploadId: string; photoUploadUrl: string; thumbUploadUrl: string; expiresAt: DateTime; }

interface ConfirmRequest { uploads: { uploadId: string; width: number; height: number }[]; uploaderName?: string; }
interface ConfirmResult {
  photos: Photo[];
  rejected: { uploadId: string; reason: 'missing' | 'tooLarge' | 'wrongType' | 'expired' }[];
}
```

### 12.1 The three bases

| Action | Family link (Guest) | Photo link (Photo) | Planning app (Member) |
| --- | --- | --- | --- |
| Page info | Inside `GuestPage.photos` | `GET /api/p/:photoToken` returns `PhotoLinkInfo` | Not needed |
| List albums | `GET /api/guest/:token/photos/albums` | `GET /api/p/:photoToken/albums` | `GET /api/photos/albums` |
| Photos in an album | `GET /api/guest/:token/photos/albums/:albumId` | `GET /api/p/:photoToken/albums/:albumId` | `GET /api/photos/albums/:albumId` |
| Ask for upload links | `POST /api/guest/:token/photos/uploads` | `POST /api/p/:photoToken/uploads` | `POST /api/photos/uploads` |
| Confirm uploads | `POST /api/guest/:token/photos/confirm` | `POST /api/p/:photoToken/confirm` | `POST /api/photos/confirm` |

| Endpoint | Input | Success | Errors and notes |
| --- | --- | --- | --- |
| List albums | none | 200 `{ items: Album[] }` | Event albums in event date and time order, then General. Not paged |
| Photos in an album | query `page`, `limit` (default 60) | 200 `{ album: Album; items: Photo[]; total; page; limit }`, newest first | `NOT_FOUND`. Every photo has fresh links |
| Ask for upload links | `UploadRequest` | 200 `{ uploads: UploadTicket[] }` | `LINK_INVALID`, `WEBSITE_NOT_PUBLISHED` (guests only), `PHOTO_UPLOADS_PAUSED` (guests only), `PHOTO_LIMIT_REACHED` (not enough room left), `PHOTO_INVALID` (a file is over 5 MB), `NOT_FOUND` (album), `RATE_LIMITED` (30 an hour for each link, and 100 photos a day for each IP and link for guests) |
| Confirm uploads | `ConfirmRequest` | 201 `ConfirmResult` | `UPLOAD_EXPIRED`, `PHOTO_LIMIT_REACHED`, `PHOTO_INVALID`, `RATE_LIMITED` |

**How the two steps work (architecture document, section 10.2)**

1. **Ask.** The server checks access, album, pause setting and room left. It returns two short-lived (10 minutes) upload links for each file: one for the photo and one for the thumbnail. They point to the `incoming/` folder and accept only `image/jpeg`.
2. **Upload.** The phone sends the files straight to R2.
3. **Confirm.** The server checks each upload ID, then checks that both files exist, are JPEG, and are within size (photo up to 5 MB after resizing). It reserves the count in one atomic step (database document, section 8), copies the files to `photos/` and `thumbs/`, saves the records and adds to the album count. Files that fail are listed in `rejected` and deleted.

`uploadId` is a signed text made by the server. It holds the wedding, album, new photo ID, who uploaded (family, photo link or user) and an expiry. Because it is signed, the server keeps no state between the two steps, and nobody can confirm an upload for a different album or wedding.

### 12.2 Planning-app-only photo routes

| Method and path | Access | Input | Success | Errors and notes |
| --- | --- | --- | --- | --- |
| `DELETE /api/photos/:id` | Member | none | 204 | Deletes the files, then the record, and lowers both counts. Permanent. `NOT_FOUND` |
| `PATCH /api/photos/:id` | Member | `{ albumId: Id }` | 200 `Photo` | Moves the photo and updates both album counts. `NOT_FOUND` |
| `GET /api/photos/link` | Member | none | 200 `{ link; photoToken; uploadsOpen; count; limit }` | The screen draws the QR code from `link` |
| `POST /api/photos/reset-link` | Member | none | 200 `{ link; photoToken }` | The old photo link and printed QR codes stop working |
| `PATCH /api/photos/settings` | Member | `{ uploadsOpen: boolean }` | 200 `{ uploadsOpen }` | Pauses or opens guest uploads. Members can always upload |

**Rules for all three bases**

- A `downloadUrl` is signed so the browser saves the file with a name such as `riya-arjun-haldi-001.jpg`.
- Owners and organizers upload from the planning app without the guest limits. Their photos record the user as the uploader.
- Everything under `/api/guest/:token/photos` and `/api/p/:photoToken` answers `WEBSITE_NOT_PUBLISHED` while the website is a Draft, and `LINK_INVALID` after the wedding is deleted or the photos were purged (the page then shows “Photos are no longer available”).

## 13. Live streams, tasks, expenses, vendors and the card

An unknown `eventId` in a body gives `EVENT_NOT_FOUND`. An unknown vendor or task owner gives `VALIDATION_ERROR` on that field.

### 13.1 Live streams (`liveStreams`)

```
interface LiveStream { id: Id; title: string; youtubeId: string; watchUrl: string; eventId?: Id; visible: boolean; note?: string; }
interface LiveStreamInput { title: string /* 1-80 */; youtubeUrl: string; eventId?: Id | null;
  visible?: boolean /* default false */; note?: string | null /* 120 */; }
```

| Method and path | Access | Input | Success | Errors and notes |
| --- | --- | --- | --- | --- |
| `GET /api/live` | Member | none | 200 `{ items: LiveStream[] }` | Not paged (at most 5) |
| `POST /api/live` | Member | `LiveStreamInput` | 201 `LiveStream` | `LIMIT_REACHED` (5), `YOUTUBE_LINK_INVALID`, `EVENT_NOT_FOUND`. The server reads the video ID from the pasted watch, live, short or embed link and stores only the ID |
| `PATCH /api/live/:id` | Member | partial `LiveStreamInput` | 200 `LiveStream` | `NOT_FOUND`, `YOUTUBE_LINK_INVALID` |
| `DELETE /api/live/:id` | Member | none | 204 |  |

### 13.2 Tasks (`tasks`)

```
interface TaskOwner { type: 'user' | 'name'; userId?: Id; name: string; }

interface Task {
  id: Id; title: string; description?: string; owner?: TaskOwner;
  status: 'todo' | 'inProgress' | 'done'; dueDate?: DateOnly; eventId?: Id;
  overdue: boolean; daysOverdue?: number; completedAt?: DateTime;
  createdBy: PersonRef; createdAt: DateTime; updatedAt: DateTime;
}

interface TaskInput {
  title: string /* 1-120 */; description?: string | null /* 1000 */;
  owner?: { userId: Id } | { name: string /* up to 60 */ } | null;
  status?: 'todo' | 'inProgress' | 'done'; dueDate?: DateOnly | null; eventId?: Id | null;
}
```

| Method and path | Access | Input | Success | Errors and notes |
| --- | --- | --- | --- | --- |
| `GET /api/tasks` | Member | query `status` (commas allowed), `owner` (a user ID, `me` or `none`), `due` (`overdue`, `thisWeek` or `noDate`), `eventId`, `q`, `sort` (`dueDate` default with no date last, `-dueDate`, `createdAt`, `-createdAt`, `status`), `page`, `limit` | 200 `List<Task>` plus `counts: { todo; inProgress; done }` for the whole wedding | `overdue` is true when the task is not done and `dueDate` is before today in India |
| `POST /api/tasks` | Member | `TaskInput` (only `title` is needed for quick add) | 201 `Task` | `LIMIT_REACHED` (500), `EVENT_NOT_FOUND`. An `owner` with `userId` must be a member of the wedding. A typed owner name is a plain label with no notifications |
| `PATCH /api/tasks/:id` | Member | partial `TaskInput` | 200 `Task` | `NOT_FOUND`. Setting `status` to done sets `completedAt`, and changing it back clears it |
| `DELETE /api/tasks/:id` | Member | none | 204 |  |

### 13.3 Expenses and budget (`expenses`)

```
type ExpenseCategory = 'venue' | 'catering' | 'decorFlowers' | 'clothesJewellery' | 'photoVideo'
  | 'panditRituals' | 'musicEntertainment' | 'giftsFavours' | 'transport'
  | 'invitationsPrinting' | 'makeupMehndi' | 'miscellaneous';

interface Expense {
  id: Id; title: string; amount: Money; category: ExpenseCategory; date: DateOnly;
  eventId?: Id; vendorId?: Id; note?: string;
  createdBy: PersonRef; createdAt: DateTime; updatedAt: DateTime;
}

interface ExpenseInput {
  title: string /* 1-100 */; amount: Money /* 0.01 to 99999999 */; category: ExpenseCategory;
  date?: DateOnly /* default today in India */; eventId?: Id | null; vendorId?: Id | null; note?: string | null /* 300 */;
}

interface ExpenseSummary {
  budgetTotal?: Money; spent: Money; remaining?: Money; overBy?: Money; percentUsed?: number;
  byCategory: { category: ExpenseCategory; spent: Money }[];
  byEvent: { eventId?: Id; eventName?: string; spent: Money }[];   // expenses with no event have no eventId
}
```

| Method and path | Access | Input | Success | Errors and notes |
| --- | --- | --- | --- | --- |
| `GET /api/expenses` | Member | query `category` (commas allowed), `eventId`, `vendorId`, `from`, `to` (dates), `q`, `sort` (`-date` default, `date`, `amount`, `-amount`), `page`, `limit` | 200 `List<Expense>` plus `totals: { count; amount }` for the filtered result |  |
| `POST /api/expenses` | Member | `ExpenseInput` | 201 `Expense` | `LIMIT_REACHED` (1,000), `EVENT_NOT_FOUND`, `VALIDATION_ERROR` (amount below 0.01, more than 2 decimals) |
| `PATCH /api/expenses/:id` | Member | partial `ExpenseInput` | 200 `Expense` | `NOT_FOUND` |
| `DELETE /api/expenses/:id` | Member | none | 204 |  |
| `GET /api/expenses/summary` | Member | none | 200 `ExpenseSummary` | One grouped query (database document, section 7.2). Totals are rounded to 2 decimals. `overBy` appears only when spending passes the budget |
| `PUT /api/budget` | Member | `{ total: Money or null }` | 200 `{ budgetTotal?: Money }` | Sets the one total budget. `null` clears it |
| `GET /api/expenses/export.csv` | Member | the same filters as the list | 200 `text/csv` | One row per expense. Opens as a download |

### 13.4 Vendors (`vendors`)

```
type VendorCategory = 'venue' | 'caterer' | 'decorator' | 'photographer' | 'videographer' | 'makeupArtist'
  | 'mehndiArtist' | 'pandit' | 'bandDj' | 'tentHouse' | 'transport' | 'invitationPrinter'
  | 'florist' | 'jeweller' | 'clothesTailor' | 'other';

interface Vendor {
  id: Id; name: string; category: VendorCategory; contactPerson?: string; phone?: string; email?: string;
  address?: string; eventIds: Id[]; amountAgreed?: Money; status: 'shortlisted' | 'booked' | 'cancelled';
  link?: string; notes?: string; createdBy: PersonRef; createdAt: DateTime; updatedAt: DateTime;
}

interface VendorInput {
  name: string /* 1-80 */; category: VendorCategory; contactPerson?: string | null /* 60 */;
  phone?: string | null; email?: string | null; address?: string | null /* 200 */;
  eventIds?: Id[]; amountAgreed?: Money | null; status?: 'shortlisted' | 'booked' | 'cancelled';
  link?: string | null /* http or https, 300 */; notes?: string | null /* 1000 */;
}
```

| Method and path | Access | Input | Success | Errors and notes |
| --- | --- | --- | --- | --- |
| `GET /api/vendors` | Member | query `category`, `status`, `eventId`, `q`, `sort` (`name` default, `-name`, `createdAt`, `-createdAt`), `page`, `limit` | 200 `List<Vendor>` plus `bookedAmountTotal: Money` | The total of `amountAgreed` for booked vendors |
| `POST /api/vendors` | Member | `VendorInput` | 201 `Vendor` | `LIMIT_REACHED` (100), `EVENT_NOT_FOUND` |
| `PATCH /api/vendors/:id` | Member | partial `VendorInput` | 200 `Vendor` | `NOT_FOUND` |
| `DELETE /api/vendors/:id` | Member | none | 204 | Removes `vendorId` from expenses that used it |

Vendors never appear in any guest or photo response.

### 13.5 Digital invitation card (`card`)

```
interface Card {
  design: Theme; names: string; hostLine1?: string; hostLine2?: string; tagline?: string;
  eventIds: Id[]; locationLine?: string; footerNote?: string; attachToEmails: boolean;
  imageUrl?: string;     // the public address of the saved image, used inside emails
  defaults: { design: Theme; names: string; tagline?: string; locationLine: string; footerNote: string };
  updatedAt?: DateTime;
}

interface CardInput {
  design: Theme; names: string /* 1-120 */; hostLine1?: string | null; hostLine2?: string | null /* 120 each */;
  tagline?: string | null /* 80 */; eventIds: Id[] /* 0 to 5 */; locationLine?: string | null /* 120 */;
  footerNote?: string | null /* 100 */; attachToEmails: boolean;
}
```

| Method and path | Access | Input | Success | Errors and notes |
| --- | --- | --- | --- | --- |
| `GET /api/card` | Member | none | 200 `Card` | Before the first save, returns the wedding’s own values as the card and in `defaults` |
| `PUT /api/card` | Member | `CardInput` | 200 `Card` | `VALIDATION_ERROR` (more than 5 events, text too long), `EVENT_NOT_FOUND`. If `attachToEmails` is true but no image was saved yet, emails go without the image |
| `POST /api/card/image-upload` | Member | `{ sizeBytes: number }` (at most 1,500,000) | 200 `{ uploadUrl: string; expiresAt: DateTime }` | A short-lived upload link for one PNG. The browser draws the card and uploads it straight to R2 |
| `POST /api/card/image-confirm` | Member | none | 200 `Card` | Checks the file exists and is within size, then saves its name and a new random `imageToken`. `PHOTO_INVALID` if the file is missing |
| `GET /api/public/card/:cardToken.png` | Public | path `cardToken` | 200 `image/png`, `Cache-Control: public, max-age=86400` | `LINK_INVALID`. Used inside emails. The card has no personal data, only the details the couple chose to show |

## 14. System routes

| Method and path | Access | Input | Success | Errors and notes |
| --- | --- | --- | --- | --- |
| `POST /api/jobs/daily` | Job | `{ force?: boolean }` | 200 `{ runDate: DateOnly; status: 'succeeded' or 'failed'; summary: { remindersQueued; emailsSent; emailsWaiting; emailsFailed; photoNoticesSent; photosPurged; weddingsDeleted; invitesExpired; countsRepaired } }` | `JOB_SECRET_INVALID`, `JOB_ALREADY_RUNNING` (409) if it ran today or is running, unless `force` is true after a failure. It runs the steps in the architecture document, section 12, and writes a `jobRuns` record. The caller waits up to 2 minutes |
| `POST /api/webhooks/resend` | Signature | The email provider’s event (raw body) | 204 | `SIGNATURE_INVALID`. This route reads the raw body, because the signature is checked against exact bytes, so it must be set up before the JSON reader. A bounce marks the family’s invitation Failed with the reason. A complaint sets `remindersStopped`. Events for unknown email IDs are ignored with 204 |
| `GET /health` | Public | none | 200 `{ status: 'ok'; db: 'ok'; time: DateTime }` | 503 `{ status: 'degraded'; db: 'down' }` if the database cannot be pinged. Not under `/api`, and not in the standard error shape, so uptime monitors can read it |
| `GET /g/*`, `/p/*`, `/app/*`, `/` | Public |  | The React `index.html` | Not API routes. Guest and photo addresses get the page head filled in first (architecture document, section 8.3) |

## 15. Rate limits

The limits are kept in server memory, so they restart when the server restarts (fine for one server). A caller who passes a limit gets `429 RATE_LIMITED` with `Retry-After`.

| Route group | Limit | Counted by |
| --- | --- | --- |
| `POST /api/auth/login` | 5 per 15 minutes | IP and email together |
| `POST /api/auth/signup` | 10 per hour | IP |
| `POST /api/auth/forgot` | 3 per hour for an email, 10 per hour for an IP | Email, and IP |
| `POST /api/auth/resend-verification` | 3 per hour | User |
| `POST /api/organizers/invites` | 20 per day | Wedding |
| `POST /api/invitations/send`, `POST /api/reminders/send`, bulk send actions | 10 per hour | Wedding |
| `GET /api/site/:slug`, `GET /api/guest/:token` | 60 per minute | IP |
| `PUT /api/guest/:token/rsvp` and `.../rsvp/all` | 30 per minute | Token |
| Photo upload links (`.../uploads`) | 30 per hour, and 100 photos per day | Link, and IP with link (guests only) |
| Photo confirm (`.../confirm`) | 30 per hour | Link |
| Everything else under `/api` | 300 per minute | User, or IP when not logged in |
| Job and webhook routes | No limit | Protected by secret and signature |

## 16. How the app uses the API

### 16.1 The client

- One function, `apiFetch(path, options)`, calls the API with the session cookie, reads JSON, and turns any error answer into an `ApiError` with `code`, `message`, `details` and `requestId`.
- Each module has a small file in `client/src/features/<module>/api.ts` with one function per endpoint, typed with the types from `shared/src/api-types.ts`. Screens never write URLs.
- Inputs are checked with the same Zod schemas before sending, so most mistakes show next to the field without a round trip.

### 16.2 Reading and refreshing

| Screen | Calls | Refresh |
| --- | --- | --- |
| App start | `GET /api/auth/me` | On load. A 401 means show the login page |
| Dashboard | `GET /api/dashboard` | Every 30 seconds and on tab focus |
| Events | `GET /api/events` | On tab focus. Cleared after any event change |
| Event detail | `GET /api/events/:id`, `GET /api/events/:id/guests` | Every 30 seconds and on tab focus |
| Guests | `GET /api/guests` with filters | Every 30 seconds and on tab focus |
| Invitation grid | `GET /api/guests/grid` | Cleared after a cell change |
| Tasks, expenses, vendors, live, organizers | Their list endpoints | On tab focus. Cleared after any change |
| Photos | `GET /api/photos/albums`, album photos | On open. Links last 1 hour, so a screen open longer re-reads |
| Guest page | `GET /api/guest/:token` | On load, on tab focus, and after each reply |

Any change to guests, events or replies also clears the dashboard data, because its numbers depend on them.

### 16.3 What the screen does for each error code

| Code | Screen behaviour |
| --- | --- |
| `NOT_LOGGED_IN` | Go to the login page and come back after login |
| `NOT_ALLOWED` | Show “Only the couple can do this” and hide the control next time |
| `VALIDATION_ERROR` | Show each message next to its field |
| `LIMIT_REACHED` | Show the limit in words, for example “You can add up to 30 events” |
| `RATE_LIMITED` | “Please wait a moment and try again”, with the seconds from `Retry-After` |
| `LINK_INVALID` | The friendly invalid-link page |
| `RSVP_LOCKED`, `RSVP_COUNT_TOO_HIGH` | The message next to that event, and the control reset |
| `MEMBERS_BELOW_REPLIES`, `REPLIES_WOULD_BE_LOST` | A confirmation box with the numbers. Confirm repeats the call with the flag |
| `WEBSITE_NOT_PUBLISHED` | “Publish the website first” with a button to the setting |
| `PHOTO_LIMIT_REACHED`, `PHOTO_UPLOADS_PAUSED` | A friendly full-screen message in the upload screen |
| `SERVER_ERROR` or no connection | “Something went wrong, please try again” with a retry button. The typed data is kept |

## 17. Testing the API

### 17.1 One list of routes

Every route is registered through one helper, `defineRoute`, which records its method, path, access label, input schema, output schema and rate limit in a single list (the route registry). The server builds its routes from this list, and the tests read the same list, so the code and the tests cannot drift apart.

### 17.2 Tests

| Test | What it proves |
| --- | --- |
| **Contract test for each endpoint** | The success answer, every error code listed in this document for that endpoint, and bad input for each required field |
| **Access test, generated from the registry** | For every route, calling it as no one, as an organizer, as an owner, as an owner of another wedding, and as a guest with a wrong token gives the status that the route’s access label says. A new route without an access label fails the build |
| **Wedding isolation test** | Two weddings are created. Every planning route, called by wedding B with wedding A’s record IDs, answers `404` and changes nothing |
| **Response shape test** | Every answer is checked against its output schema from `shared/src/api-types.ts`. Extra or missing fields fail |
| **Guest privacy test** | A deep scan of every guest and photo answer finds none of the forbidden fields: private note, phone, email, budget, tasks, vendors, other families, internal IDs of other weddings |
| **Rate limit tests** | The sixth wrong login in 15 minutes gives `429` with `Retry-After`. RSVP and guest page limits work |
| **Email tests** | With a fake email provider: 101 invitations send 100 and leave 1 queued. A repeated send never sends twice. A failed send can be retried. A bounce webhook marks the family Failed |
| **Photo tests** | With a fake file store: the two-step upload works, an expired `uploadId` is refused, 20 uploads at once with 5 places left give exactly 5 photos, guests are blocked when uploads are paused but members are not |
| **Job tests** | The daily job queues the right reminders, a second call the same day gives `409`, and a repeat after a failure with `force` continues safely |
| **Webhook test** | A wrong or missing signature gives `401`, and the raw body is used to check it |
| **Document check** | A script compares the endpoints in this document with the registry and fails if one is missing or extra, and checks that every error code used in the code appears in section 3 |

### 17.3 Tools

Vitest and Supertest, an in-memory MongoDB running as a one-node replica set (for transactions), and fake versions of the email provider and the file store. The server receives the email and storage services when it starts, so tests pass in the fakes. Browser tests (Playwright) use the real API with the same fakes.

## 18. Examples

These show the shape of real calls. IDs are shortened.

**1. Sign up**

```
POST /api/auth/signup
{ "name": "Riya Sharma", "email": "riya@example.com", "password": "Wedding2027" }

201
{ "user": { "id": "65f1..01", "name": "Riya Sharma", "email": "riya@example.com",
           "emailVerified": false } }
```

**2. Create the wedding**

```
POST /api/wedding
{ "brideName": "Riya", "groomName": "Arjun", "date": "2027-02-27", "city": "Patna",
  "theme": "traditional" }

201
{ "id": "65f1..10", "brideName": "Riya", "groomName": "Arjun", "date": "2027-02-27",
  "city": "Patna", "theme": "traditional", "slug": "riya-arjun-27feb",
  "websiteUrl": "https://riya-arjun-27feb.makemymarriage.com",
  "websiteStatus": "draft", "replyToEmail": "riya@example.com", ... }
```

**3. Add a family invited to two events**

```
POST /api/guests
{ "familyName": "Sharma Family", "side": "groom", "members": 5,
  "email": "sharma@example.com", "eventIds": ["65f1..e1", "65f1..e2"] }

201
{ "id": "65f1..a1", "familyName": "Sharma Family", "side": "groom", "members": 5,
  "link": "https://riya-arjun-27feb.makemymarriage.com/g/sharma-x7k2m9qa",
  "inviteStatus": "notSent", "replyStatus": "noReply",
  "rsvpSummary": { "invited": 2, "yes": 0, "no": 0, "pending": 2, "peopleConfirmed": 0 },
  "invitations": [ { "eventId": "65f1..e1", "status": "pending", "count": 0 },
                   { "eventId": "65f1..e2", "status": "pending", "count": 0 } ], ... }
```

**4. A guest opens the link**

```
GET /api/guest/sharma-x7k2m9qa

200
{ "state": "ready", "completed": false,
  "wedding": { "brideName": "Riya", "groomName": "Arjun", "theme": "traditional",
               "date": "2027-02-27", "city": "Patna" },
  "family": { "greeting": "Sharma Family", "members": 5, "remindersStopped": false },
  "events": [ { "id": "65f1..e1", "name": "Haldi", "date": "2027-02-12", "startTime": "10:00",
                "venueName": "Arjun’s village", "schedule": [],
                "rsvp": { "status": "pending", "count": 0 }, "locked": false }, ... ] }
```

**5. The guest replies, first with a mistake**

```
PUT /api/guest/sharma-x7k2m9qa/rsvp
{ "eventId": "65f1..e1", "status": "yes", "count": 8 }

422
{ "error": { "code": "RSVP_COUNT_TOO_HIGH", "message": "The count cannot be more than 5.",
             "details": { "max": 5 }, "requestId": "req_8f2c1d" } }

PUT /api/guest/sharma-x7k2m9qa/rsvp
{ "eventId": "65f1..e1", "status": "yes", "count": 4 }

200
{ "eventId": "65f1..e1", "rsvp": { "status": "yes", "count": 4 } }
```

**6. Photo upload (three calls)**

1. `POST /api/guest/sharma-x7k2m9qa/photos/uploads` with the album and the file sizes returns an `uploadId` and two upload links for each photo.
2. The phone sends each photo and thumbnail straight to the upload links.
3. `POST /api/guest/sharma-x7k2m9qa/photos/confirm` with the upload IDs and sizes returns the saved photos, with fresh links.

## 19. Interview notes

| Question | A short answer |
| --- | --- |
| How is your API designed? | REST with plural resource names, correct methods, one error format, paging on lists and a registry of routes that the tests also use |
| 400, 422, 401, 403, 404: how did you choose? | 400 for a malformed request, 422 when the data is well-formed but breaks a rule, 401 when not logged in, 403 when logged in but not allowed, 404 when it does not exist, including another wedding’s data, so its existence is not revealed |
| PUT, PATCH or POST? | `PUT` sets a whole value and is safe to repeat (an RSVP), `PATCH` changes some fields (and `null` clears one), `POST` creates or runs an action |
| What is idempotency here? | Repeating a call has the same effect as once. RSVP and delete are naturally so, and emails have a unique key so a repeat never sends twice |
| How do guests get access without logging in? | A long random token in the link acts like a key (a capability link). It is rate limited, can be regenerated, and every guest answer comes from an allowed-fields list |
| How do you prevent CSRF? | The cookie is `sameSite=lax`, and the server rejects changing requests whose Origin is not our site |
| How do uploads work? | Two steps with presigned links: ask for links, upload straight to storage, then confirm so the server can verify. The upload ID is signed, so no state is kept between steps |
| How do you handle errors consistently? | One error shape with a stable `code`, a message, optional details and a request ID. The client acts on the code, never the message |
| How do you handle destructive changes? | The first call is refused with numbers, the screen asks the user, and the repeat call carries a confirm flag |
| Why no versioning? | Only our own app calls the API and is deployed together with it. A public API would add `/api/v2` |
| Why not GraphQL? | The screens need fixed, known data. REST with a few combined endpoints (the guest page and dashboard) is simpler to build, test and cache |
| How do you verify a webhook? | Check the provider’s signature against the raw request body before trusting it, so the route must read the body before the JSON parser |
| How do you test an API? | Contract tests for each endpoint, access tests generated from the route list, a wedding isolation test, response shape checks and fake email and storage services |

## 20. Decisions made here and open items

### 20.1 Decisions this document made

| # | Decision | Reason |
| --- | --- | --- |
| 1 | Deleting a wedding and deleting an account use `POST` with a body, not `DELETE` with a body | Some tools ignore a body on `DELETE` |
| 2 | `null` clears an optional field in a `PATCH` | Clear and simple |
| 3 | Destructive changes need a confirm flag on a repeated call | The server stays in control, with no hidden state |
| 4 | Duplicate phone or email on a family is a `warnings` entry, not an error | The PRD says to warn but allow saving |
| 5 | `uploadId` is signed and stateless | No database state between the two upload steps |
| 6 | The photo size cap is 5 MB after the phone resizes it (the PRD’s 15 MB is the size before resizing) | Matches the database document |
| 7 | The per-device photo limit is approximated by IP and link | A server cannot identify a device without accounts |
| 8 | Organizers do not see other members’ email addresses | The PRD lets them see who has access, not their details |
| 9 | Members can record a reply after the event date, guests cannot | Lets the couple correct records |
| 10 | A Yes needs a count from 1 to the family size, and no default | The guest always chooses the number |
| 11 | CSV downloads are UTF-8 with a byte order mark | Hindi text opens correctly in Excel |
| 12 | Small lists (events, streams, albums, organizers) are not paged | At most about 30 items |

### 20.2 Open items

1. Check the email provider’s documentation for the exact webhook signature headers and the bounce and complaint event names when you integrate it.
2. Decide later whether to generate an OpenAPI file from the Zod schemas. It is not needed for Version 1.
3. Measure how long the daily job takes with a large wedding. If it passes about 60 seconds, split it into steps that the timer calls one after another.
4. Confirm the confirmation text for deleting a wedding (the couple’s names as shown on screen).
