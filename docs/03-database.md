# Make My Marriage – Database Design Document

*Version 1.0 draft · 23 November 2026 · Companion to PRD v1.1 and System Architecture Document v1.0 · Status: Ready for review*

## 1. Purpose and scope

This document defines the MongoDB database for Version 1: every collection, every field with its rules, the indexes, how records relate, what happens when something is deleted, and the main queries each screen needs.

It expands section 6 of the System Architecture Document. Where it adds or changes something, the change is listed here so nothing is a surprise.

**Four small refinements to the architecture document**

| # | Refinement | Why |
| --- | --- | --- |
| 1 | `guestFamilies` gets a small `rsvpSummary` (invited, yes, no, pending, people confirmed) | The guest list can filter and show reply status without joining other collections |
| 2 | `guestFamilies` gets a `searchKey` text field | Simple case-insensitive search by name, phone or email |
| 3 | `albums` gets `isGeneral` and a `photoCount` | One General album per wedding, and album counts without counting photos each time |
| 4 | Dates are stored as text such as `2027-02-27` and times as `18:00` | No time zone mistakes for dates and times that people type |

**How to use this document with an AI tool.** Each collection section is written so it can be given to the AI as a complete instruction for one Mongoose model: fields, rules, indexes and related behaviour. Ask the AI to follow the conventions in section 2 for every model.

**Out of scope.** Version 2 and later features. Where a later feature would add a collection, the architecture document section 23 explains how.

## 2. Conventions

| Topic | Rule |
| --- | --- |
| Database | One MongoDB database per environment: `mmm_dev` and `mmm_prod` |
| Collection names | Plural, camelCase, for example `guestFamilies`. Model names are singular PascalCase, for example `GuestFamily` |
| Field names | camelCase. Booleans are plain adjectives or past tenses (`visible`, `remindersStopped`), never `isX`, except `isGeneral` on albums where it reads clearly |
| IDs | MongoDB `ObjectId` in `_id`. References are named after what they point to, for example `weddingId`, `familyId`. They are stored as `ObjectId`, never as text |
| Wedding scope | Every collection that belongs to a wedding has a required `weddingId`, and it is the **first field of every compound index**. Every query includes it (architecture document, section 7.3) |
| Created and changed | Mongoose `timestamps: true` adds `createdAt` and `updatedAt` (UTC) to every collection |
| Who changed it | Records people edit (events, families, tasks, expenses, vendors) also have `createdBy` and `updatedBy` (user IDs) |
| Date only | Text in the form `YYYY-MM-DD` (wedding date, event date, due date, expense date, run date) |
| Time only | Text in the form `HH:mm`, 24-hour (event start and end, schedule times) |
| Date and time | A real `Date` in UTC (`sentAt`, `repliedAt`, `expiresAt`). The app converts to India Standard Time for screens |
| Today in India | Computed in the app as a `YYYY-MM-DD` text in `Asia/Kolkata`. Comparing it with date-only text gives “has this event passed” without any time zone arithmetic |
| Money | A number in rupees with at most 2 decimals, never negative. The app rounds to 2 decimals before saving and after adding |
| Text | Trimmed before saving. Empty text is not stored (the field is left out). Emails are lowercase. Unicode is allowed everywhere, so names in Hindi work |
| Options | Stored as short lowercase text (for example `bride`, `inProgress`), defined once in `shared/src/constants.ts` and used by the database, the API and the screens |
| Optional fields | Left out when empty. Never stored as `null` or `""` |
| Deleting | Real deletion, not a “deleted” flag, except the wedding, which has `deleteRequestedAt` while the cleanup job runs |
| Lengths | The limits come from the PRD and are checked in Zod (API) and Mongoose (database), so a bug in one still cannot save bad data |
| Defaults | Defined in the Mongoose schema, not scattered through the code |
| Version key | Mongoose’s `__v` stays on. It is not used by the app |

## 3. Overview

### 3.1 Collections

| Collection | Holds | Belongs to a wedding | Records in a very large wedding |
| --- | --- | --- | --- |
| `users` | People who log in | No | 1 to 11 |
| `sessions` | Login sessions (managed by the session library) | No | A few |
| `authTokens` | Password reset and email verification tokens | No | Few, they expire |
| `weddings` | One per wedding, with its settings | It is the wedding | 1 |
| `weddingMembers` | Which user belongs to which wedding, and as what | Yes | Up to 12 |
| `organizerInvites` | Invitations to organizers | Yes | Up to about 20 |
| `events` | Events with their schedule inside | Yes | Up to 30 |
| `guestFamilies` | One per invited family | Yes | Up to 1,000 |
| `invitations` | One per family per invited event, holding the RSVP | Yes | Up to about 5,000 (30,000 at the extreme) |
| `emailQueue` | Every email from queued to sent | Yes (system emails: no) | About 3,000 |
| `tasks` | Task list | Yes | Up to 500 |
| `expenses` | Expense list | Yes | Up to 1,000 |
| `vendors` | The couple’s vendor list | Yes | Up to 100 |
| `liveStreams` | YouTube links | Yes | Up to 5 |
| `albums` | One per event plus General | Yes | Up to 31 |
| `photos` | One per uploaded photo | Yes | Up to 1,000 |
| `jobRuns` | Log of daily job runs | No | One per day |

### 3.2 How the records relate

```
users --1:1-- weddingMembers --N:1-- weddings

weddings 1--N events 1--N invitations N--1 guestFamilies N--1 weddings
    |                  \                        \
    |                   (embedded) schedule      linkToken, rsvpSummary
    |
    +--N tasks      (ownerUserId optional, eventId optional)
    +--N expenses   (eventId optional, vendorId optional)
    +--N vendors    (eventIds optional list)
    +--N liveStreams (eventId optional)
    +--N albums 1--N photos      (event albums have eventId, General has none)
    +--N organizerInvites
    +--N emailQueue  (familyId optional)

Settings that exist once per wedding live inside the wedding record:
  reminderSettings, card, budgetTotal, photo settings
```

### 3.3 Reading this document

Each collection in section 4 has the same parts: purpose, fields, indexes and rules. In the fields tables, **Req** means required. A field marked **System** is set by the server and never accepted from a request.

## 4. Collections

### 4.1 `users`

People who log in: owners and organizers.

| Field | Type | Req | Rules |
| --- | --- | --- | --- |
| `name` | Text | Yes | 1 to 80 characters |
| `email` | Text | Yes | Valid email, lowercase, unique |
| `passwordHash` | Text | Yes | bcrypt hash. Never returned by the API |
| `emailVerifiedAt` | Date | No | Set when the verification link is used |
| `sessionVersion` | Number | Yes | Whole number, default 0. Add 1 to log out of all devices |
| `lastLoginAt` | Date | No | Set on each login |

| Index | Why |
| --- | --- |
| `email` unique | Login and duplicate check |

**Rules.** A user is never deleted while they are the last owner of a wedding. Deleting a user (leaving or account deletion) follows the table in section 6.

### 4.2 `sessions`

Managed by `connect-mongo`. The app does not read or write this collection directly. Documented here so nobody is surprised by it.

| Field | Meaning |
| --- | --- |
| `_id` | The session ID (text), the same value as in the cookie |
| `session` | The session content as text: cookie settings, `userId`, `sessionVersion` |
| `expires` | When the session ends |

A time-to-live index on `expires` removes ended sessions automatically.

### 4.3 `authTokens`

One-time tokens for email verification and password reset.

| Field | Type | Req | Rules |
| --- | --- | --- | --- |
| `userId` | ObjectId | Yes | The user the token is for |
| `type` | Option | Yes | `verifyEmail` or `resetPassword` |
| `tokenHash` | Text | Yes | SHA-256 of the random token, so a database leak does not reveal usable tokens |
| `expiresAt` | Date | Yes | 24 hours after creation for verification, 60 minutes for reset |
| `usedAt` | Date | No | Set when used. A used token cannot be used again |

| Index | Why |
| --- | --- |
| `tokenHash` unique | Lookup when the link is opened |
| `expiresAt` with time-to-live 0 | Removed automatically after it expires |
| `userId + type` | Replace older tokens when a new one is requested |

### 4.4 `weddings`

One record per wedding. It also holds the settings that exist once per wedding.

| Field | Type | Req | Rules |
| --- | --- | --- | --- |
| `brideName` | Text | Yes | 1 to 60 characters |
| `groomName` | Text | Yes | 1 to 60 characters |
| `date` | Date only | Yes | The main wedding day. A past date is allowed |
| `city` | Text | Yes | 1 to 80 characters |
| `welcomeMessage` | Text | No | Up to 500 characters |
| `story` | Text | No | Up to 1,000 characters |
| `tagline` | Text | No | Up to 80 characters |
| `theme` | Option | Yes | `celebration`, `traditional` or `royal`. Default `traditional` |
| `slug` | Text | Yes | Unique. 3 to 40 characters: lowercase letters, digits and hyphens, not starting or ending with a hyphen. Not a reserved word |
| `replyToEmail` | Text | Yes | Valid email. Defaults to the owner’s email |
| `websiteStatus` | Option | Yes | `draft` or `published`. Default `draft` |
| `publishedAt` | Date | No | When it was last published |
| `reminderSettings` | Object | Yes | `enabled` (default true), `firstAfterDays` (1 to 30, default 7), `repeatDays` (1 to 30, default 7), `maxCount` (1 to 5, default 3) |
| `budgetTotal` | Number | No | Money. The one total budget |
| `card` | Object | No | The digital invitation card settings (below) |
| `whatsappTemplate` | Text | No | Up to 500 characters, with placeholders for family, names, date and link |
| `photoToken` | Text | Yes | Unique. 12 random characters for the shared photo link and QR code |
| `photoUploadsOpen` | Boolean | Yes | Default true. Pauses guest uploads when false |
| `photoLimit` | Number | Yes | Whole number. Default from the `PHOTO_LIMIT_PER_WEDDING` setting (1,000) |
| `photoCount` | Number | Yes | Whole number, 0 or more, default 0. Photos stored now |
| `photosNoticeSentAt` | Date | No | When the 30-day deletion notice was sent |
| `photosPurgedAt` | Date | No | When the photos were deleted after one year |
| `deleteRequestedAt` | Date | No | Set when an owner deletes the wedding. Guest pages stop working at once |
| `createdBy` | ObjectId | Yes | The owner who created it |

**The `card` object**

| Field | Type | Rules |
| --- | --- | --- |
| `design` | Option | Same options as `theme`. Defaults to the wedding theme |
| `names` | Text | Up to 120 characters |
| `hostLine1`, `hostLine2` | Text | Up to 120 characters each |
| `tagline` | Text | Up to 80 characters |
| `eventIds` | List of ObjectId | Up to 5 events shown |
| `locationLine` | Text | Up to 120 characters |
| `footerNote` | Text | Up to 100 characters |
| `attachToEmails` | Boolean | Default false |
| `imageKey` | Text | The R2 file name of the saved card image, if it is attached to emails |
| `imageToken` | Text | Random text used in the public image address inside emails |

| Index | Why |
| --- | --- |
| `slug` unique | Address lookup and uniqueness |
| `photoToken` unique | Photo link lookup |
| `card.imageToken` unique, only when present | Card image in emails |
| `date` | The daily job finds weddings due for photo notices and deletion |
| `deleteRequestedAt`, only when present | The cleanup job finds weddings to delete |

**Rules.** Changing `slug` makes every old guest address with the old slug invalid. Changing `date` does not change the slug. `photoCount` changes only through the atomic steps in section 8.

### 4.5 `weddingMembers`

Who belongs to which wedding. Version 1 allows one wedding for each user.

| Field | Type | Req | Rules |
| --- | --- | --- | --- |
| `weddingId` | ObjectId | Yes |  |
| `userId` | ObjectId | Yes |  |
| `role` | Option | Yes | `owner` or `organizer` |
| `relationshipLabel` | Text | No | Up to 40 characters, such as Father or Brother |
| `addedBy` | ObjectId | Yes | The owner who added them (for the first owner, themselves) |

| Index | Why |
| --- | --- |
| `userId` unique | One wedding per user. Finds a user’s wedding at login |
| `weddingId + userId` unique | Safe against duplicates |
| `weddingId + role` | Count owners and list people |

**Rules.** At most 2 owners and 10 organizers per wedding, checked by the service. A wedding always has at least one owner.

### 4.6 `organizerInvites`

| Field | Type | Req | Rules |
| --- | --- | --- | --- |
| `weddingId` | ObjectId | Yes |  |
| `name` | Text | Yes | 1 to 80 characters |
| `email` | Text | Yes | Valid email, lowercase |
| `roleToGrant` | Option | Yes | `organizer` or `owner` (for the partner) |
| `tokenHash` | Text | Yes | SHA-256 of the random token in the email link |
| `status` | Option | Yes | `pending`, `accepted`, `cancelled` or `expired`. Default `pending` |
| `expiresAt` | Date | Yes | 7 days after creation |
| `invitedBy` | ObjectId | Yes | An owner |
| `acceptedBy` | ObjectId | No | The user who accepted |
| `acceptedAt` | Date | No |  |

| Index | Why |
| --- | --- |
| `tokenHash` unique | Lookup when the link is opened |
| `weddingId + status` | List the people and pending invites |
| `weddingId + email` unique, only while `pending` | Stops two pending invites for the same email |

### 4.7 `events`

One record per event. The schedule is stored inside the event, because it is always read with it and has at most 30 items.

| Field | Type | Req | Rules |
| --- | --- | --- | --- |
| `weddingId` | ObjectId | Yes |  |
| `name` | Text | Yes | 1 to 60 characters |
| `date` | Date only | Yes |  |
| `startTime` | Time only | Yes |  |
| `endTime` | Time only | No | Must be after `startTime` |
| `venueName` | Text | No | Up to 100 characters |
| `address` | Text | No | Up to 300 characters |
| `mapLink` | Text | No | Must start with `http://` or `https://`. Up to 500 characters |
| `description` | Text | No | Up to 500 characters |
| `dressCode` | Text | No | Up to 100 characters |
| `needsDetails` | Boolean | Yes | Default false. True for events made by a template until the user saves edits to date, time or venue |
| `templateKey` | Text | No | For template events, for example `mithila.haldi`. Stops the same template event being added twice |
| `schedule` | List | No | Up to 30 items, kept in time order. See below |
| `createdBy`, `updatedBy` | ObjectId | Yes |  |

**Schedule item (inside `schedule`)**

| Field | Type | Req | Rules |
| --- | --- | --- | --- |
| `_id` | ObjectId | System | Added automatically, so the screen can reorder and edit one item |
| `time` | Time only | Yes |  |
| `title` | Text | Yes | 1 to 80 characters |
| `note` | Text | No | Up to 200 characters |

| Index | Why |
| --- | --- |
| `weddingId + date + startTime` | The events list in order, and the dashboard’s upcoming events |
| `weddingId + templateKey`, only when present | Detect an already-added template event |

**Rules.** At most 30 events per wedding, checked by the service. Deleting an event follows section 6.

### 4.8 `guestFamilies`

One record per invitation unit: a family or household.

| Field | Type | Req | Rules |
| --- | --- | --- | --- |
| `weddingId` | ObjectId | Yes |  |
| `familyName` | Text | Yes | 1 to 60 characters |
| `greetingOverride` | Text | No | Up to 80 characters |
| `side` | Option | Yes | `bride` or `groom` |
| `members` | Number | Yes | Whole number, 1 to 50 |
| `phone` | Text | No | Plus sign and digits only, up to 16 characters. A 10-digit Indian number is saved with `+91` in front |
| `email` | Text | No | Valid email, lowercase |
| `note` | Text | No | Up to 300 characters. Private to the couple and organizers |
| `linkToken` | Text | Yes | Unique. A readable prefix of up to 12 letters and digits, a hyphen, then 8 random characters. System |
| `searchKey` | Text | Yes | System. Lowercase text made of the family name, greeting, phone digits and email, joined by spaces. Used for search |
| `invite` | Object | Yes | `status` (`notSent`, `sent` or `failed`, default `notSent`), `sentAt` (Date), `lastError` (text, up to 300 characters) |
| `firstOpenedAt` | Date | No | System. Set the first time a guest opens the link (not by the couple’s preview) |
| `remindersStopped` | Boolean | Yes | Default false. True after “Stop reminders” or a complaint |
| `reminderCount` | Number | Yes | Whole number, default 0. Reminders sent so far |
| `lastReminderAt` | Date | No |  |
| `rsvpSummary` | Object | Yes | System. `invited`, `yes`, `no`, `pending`, `peopleConfirmed` (whole numbers, default 0) and `lastRepliedAt` (Date) |
| `createdBy`, `updatedBy` | ObjectId | Yes |  |

**How `rsvpSummary` works.** After any change to this family’s invitations (a reply, an event added or removed), the service re-reads the family’s invitations (at most 30) and rewrites the summary: `invited = yes + no + pending`, and `peopleConfirmed` is the total of the Yes counts. The summary is never accepted from a request. A repair function can rebuild it from the invitations at any time.

**Reply status for filters and lists, worked out from the summary**

| Status | Condition |
| --- | --- |
| No events | `invited` is 0 |
| No reply | `invited` is above 0 and `yes + no` is 0 |
| Some replied | `pending` is above 0 and `yes + no` is above 0 |
| All replied | `invited` is above 0 and `pending` is 0 |

**Invitation status shown to the couple.** Not sent, Sent, Failed come from `invite.status`. **No email** is not stored. It is shown when the `email` field is missing.

| Index | Why |
| --- | --- |
| `linkToken` unique | The guest page lookup, the most-used query |
| `weddingId + familyName` | Default list order and name sort |
| `weddingId + side + familyName` | Filter by side |
| `weddingId + createdAt` | Sort by date added |
| `weddingId + invite.status` | Filter by invitation status |
| `invite.status + remindersStopped + rsvpSummary.pending` | The daily job finds families that may need a reminder, across all weddings |

**Search.** The list search uses a case-insensitive match of the typed text against `searchKey`, within one wedding (at most 1,000 records), so no special search index is needed.

**Example**

```
{ "_id": "65f1...a1", "weddingId": "65f1...01",
  "familyName": "Sharma Family", "side": "groom", "members": 5,
  "phone": "+919876543210", "email": "sharma@example.com",
  "linkToken": "sharma-x7k2m9qa",
  "searchKey": "sharma family 919876543210 sharma@example.com",
  "invite": { "status": "sent", "sentAt": "2027-01-05T03:31:00Z" },
  "remindersStopped": false, "reminderCount": 0,
  "rsvpSummary": { "invited": 2, "yes": 2, "no": 0, "pending": 0,
                   "peopleConfirmed": 9, "lastRepliedAt": "2027-01-07T11:02:00Z" } }
```

### 4.9 `invitations`

One record for each family and each event it is invited to. It holds the RSVP.

| Field | Type | Req | Rules |
| --- | --- | --- | --- |
| `weddingId` | ObjectId | Yes | Copied from the family, so queries can be limited to one wedding without a join |
| `familyId` | ObjectId | Yes |  |
| `eventId` | ObjectId | Yes |  |
| `rsvp` | Object | Yes | `status` (`pending`, `yes` or `no`, default `pending`), `count` (whole number, 0 to 50, default 0), `repliedAt` (Date), `repliedByType` (`guest` or `user`), `repliedByUserId` (ObjectId, when a user recorded it) |

**Rules**

- `status` `pending` means `count` is 0 and there is no `repliedAt`. `no` means `count` is 0. `yes` means `count` is at least 1.
- `count` can never be more than the family’s `members`. The service checks it, because the database cannot compare two collections.
- There is exactly one invitation for each family and event pair.
- An invitation is created when the couple ticks an event for a family, and deleted when they untick it. A new one starts as `pending`.

| Index | Why |
| --- | --- |
| `familyId + eventId` unique | One invitation per pair. The guest page lookup. RSVP upsert |
| `weddingId + eventId + rsvp.status` | Event counts and the dashboard |
| `eventId` | Event detail and event deletion |
| `weddingId + familyId` | The invitation grid and family deletion |

**Example**

```
{ "weddingId": "65f1...01", "familyId": "65f1...a1", "eventId": "65f1...e2",
  "rsvp": { "status": "yes", "count": 4, "repliedAt": "2027-01-07T11:02:00Z",
            "repliedByType": "guest" } }
```

### 4.10 `emailQueue`

Every email the system sends, from waiting to sent. It is also the email history the couple sees.

| Field | Type | Req | Rules |
| --- | --- | --- | --- |
| `type` | Option | Yes | `verifyEmail`, `resetPassword`, `organizerInvite`, `guestInvitation`, `rsvpReminder` or `photoDeletionNotice` |
| `weddingId` | ObjectId | No | Missing for account emails (verification and reset) |
| `familyId` | ObjectId | No | For guest emails |
| `userId` | ObjectId | No | For account emails |
| `to` | Text | Yes | Valid email |
| `subject` | Text | Yes | Up to 200 characters |
| `data` | Object | No | The small set of values the template needs (names, link, event list). Under 2 KB. Removed after the email is sent, to save space |
| `dedupeKey` | Text | Yes | Unique. For example `invite:{familyId}:{version}` or `reminder:{familyId}:{yyyy-mm-dd}` |
| `trigger` | Option | Yes | `system`, `auto` or `manual` |
| `status` | Option | Yes | `queued`, `sending`, `sent` or `failed`. Default `queued` |
| `attempts` | Number | Yes | Whole number, default 0, at most 3 |
| `scheduledFor` | Date | Yes | Default now |
| `sentAt` | Date | No |  |
| `error` | Text | No | Up to 300 characters |
| `providerId` | Text | No | The email provider’s ID, used to match bounce reports |
| `createdBy` | ObjectId | No | The user who pressed the button |

| Index | Why |
| --- | --- |
| `dedupeKey` unique | No one gets the same email twice |
| `status + scheduledFor` | Pick the next emails to send |
| `status + sentAt` | Count today’s sent emails for the daily cap (the cap covers the whole product, because the provider’s limit is for the whole account) |
| `weddingId + familyId + createdAt` | A family’s email history |
| `providerId` | Match bounce and complaint reports |
| `sentAt` with a 30-day time-to-live, only for account email types | Account emails are removed 30 days after sending |

**Example**

```
{ "type": "rsvpReminder", "weddingId": "65f1...01", "familyId": "65f1...a1",
  "to": "sharma@example.com", "subject": "Reminder: please reply to Riya and Arjun",
  "dedupeKey": "reminder:65f1...a1:2027-01-12", "trigger": "auto",
  "status": "sent", "attempts": 1, "sentAt": "2027-01-12T03:32:00Z",
  "providerId": "re_123abc" }
```

### 4.11 `tasks`

| Field | Type | Req | Rules |
| --- | --- | --- | --- |
| `weddingId` | ObjectId | Yes |  |
| `title` | Text | Yes | 1 to 120 characters |
| `description` | Text | No | Up to 1,000 characters |
| `ownerUserId` | ObjectId | No | An owner or organizer of the wedding. Not together with `ownerName` |
| `ownerName` | Text | No | A typed name, up to 60 characters, for example Mama ji. Not together with `ownerUserId` |
| `status` | Option | Yes | `todo`, `inProgress` or `done`. Default `todo` |
| `dueDate` | Date only | No |  |
| `eventId` | ObjectId | No |  |
| `completedAt` | Date | No | Set when `status` becomes `done`, removed when it changes back |
| `createdBy`, `updatedBy` | ObjectId | Yes |  |

| Index | Why |
| --- | --- |
| `weddingId + status + dueDate` | The task list, filters and overdue |
| `weddingId + ownerUserId` | My tasks |
| `weddingId + eventId` | Tasks for an event |

**Rules.** At most 500 tasks per wedding. Overdue is worked out when reading: `status` is not `done` and `dueDate` is before today in India.

### 4.12 `expenses`

| Field | Type | Req | Rules |
| --- | --- | --- | --- |
| `weddingId` | ObjectId | Yes |  |
| `title` | Text | Yes | 1 to 100 characters |
| `amount` | Number | Yes | Money. From 0.01 to 99,999,999 |
| `category` | Option | Yes | One of the 12 categories in section 5 |
| `date` | Date only | Yes | Default today |
| `eventId` | ObjectId | No |  |
| `vendorId` | ObjectId | No |  |
| `note` | Text | No | Up to 300 characters |
| `createdBy`, `updatedBy` | ObjectId | Yes |  |

| Index | Why |
| --- | --- |
| `weddingId + date` | The list and date filter |
| `weddingId + category` | Totals by category |
| `weddingId + eventId` | Totals by event |

The total budget is `weddings.budgetTotal`, not an expense. At most 1,000 expenses per wedding.

### 4.13 `vendors`

| Field | Type | Req | Rules |
| --- | --- | --- | --- |
| `weddingId` | ObjectId | Yes |  |
| `name` | Text | Yes | 1 to 80 characters |
| `category` | Option | Yes | One of the 16 categories in section 5 |
| `contactPerson` | Text | No | Up to 60 characters |
| `phone` | Text | No | Same format as for families |
| `email` | Text | No | Valid email, lowercase |
| `address` | Text | No | Up to 200 characters |
| `eventIds` | List of ObjectId | No | The events the vendor serves |
| `amountAgreed` | Number | No | Money, informational |
| `status` | Option | Yes | `shortlisted`, `booked` or `cancelled`. Default `shortlisted` |
| `link` | Text | No | Web address, up to 300 characters |
| `notes` | Text | No | Up to 1,000 characters |
| `createdBy`, `updatedBy` | ObjectId | Yes |  |

| Index | Why |
| --- | --- |
| `weddingId + category` | Filter by category |
| `weddingId + status` | Filter by status and the total of booked vendors |
| `weddingId + name` | Search and sort |

At most 100 vendors per wedding. Vendor data is never part of any guest or photo response.

### 4.14 `liveStreams`

| Field | Type | Req | Rules |
| --- | --- | --- | --- |
| `weddingId` | ObjectId | Yes |  |
| `title` | Text | Yes | 1 to 80 characters |
| `youtubeId` | Text | Yes | The video ID taken from the pasted link: exactly 11 characters (letters, digits, hyphen, underscore). The full address is never stored |
| `eventId` | ObjectId | No | If set, only families invited to that event see the stream |
| `visible` | Boolean | Yes | Default false |
| `note` | Text | No | Up to 120 characters |

| Index | Why |
| --- | --- |
| `weddingId + visible` | The guest page reads the visible streams |

At most 5 streams per wedding.

### 4.15 `albums`

One album for each event, plus one General album per wedding.

| Field | Type | Req | Rules |
| --- | --- | --- | --- |
| `weddingId` | ObjectId | Yes |  |
| `eventId` | ObjectId | No | Missing for the General album |
| `isGeneral` | Boolean | Yes | Default false. True only for the General album |
| `name` | Text | Yes | 1 to 60 characters. For event albums it follows the event name. The service updates it when the event is renamed |
| `photoCount` | Number | Yes | Whole number, 0 or more. Changed only with an atomic add or subtract when photos are added or deleted |

| Index | Why |
| --- | --- |
| `weddingId + eventId` unique, only when `eventId` exists | One album per event |
| `weddingId` unique, only when `isGeneral` is true | One General album per wedding |

Album order on screen is worked out when reading: event albums in event date and time order, then General. No order field is stored. The General album is created together with the wedding, and an event album is created together with its event.

### 4.16 `photos`

| Field | Type | Req | Rules |
| --- | --- | --- | --- |
| `weddingId` | ObjectId | Yes |  |
| `albumId` | ObjectId | Yes |  |
| `key` | Text | Yes | Unique. The R2 file name, `photos/{weddingId}/{photoId}.jpg` |
| `thumbKey` | Text | Yes | `thumbs/{weddingId}/{photoId}.jpg` |
| `sizeBytes` | Number | Yes | Whole number, at most 5,000,000 (after the phone resizes it) |
| `width`, `height` | Number | Yes | Whole numbers in pixels |
| `uploaderName` | Text | No | Up to 40 characters. For owners and organizers it is their account name |
| `uploadedByType` | Option | Yes | `guest` or `user` |
| `uploadedByUserId` | ObjectId | No | For uploads by an owner or organizer |
| `source` | Option | Yes | `family` (a personal link), `photoLink` (the shared link or QR code) or `app` (the planning app) |
| `familyId` | ObjectId | No | The family, when `source` is `family` |
| `uploadedAt` | Date | Yes | Default now |

| Index | Why |
| --- | --- |
| `key` unique | One record per file |
| `weddingId + albumId + uploadedAt` (newest first) | The album view |
| `weddingId + uploadedAt` | Recent photos, retention and deletion by wedding |

The photo files are in R2, not in MongoDB. The record holds only the file names and details.

### 4.17 `jobRuns`

| Field | Type | Req | Rules |
| --- | --- | --- | --- |
| `name` | Text | Yes | For example `daily` |
| `runDate` | Date only | Yes | The India date of the run |
| `status` | Option | Yes | `running`, `succeeded` or `failed` |
| `startedAt`, `finishedAt` | Date | Yes, No |  |
| `summary` | Object | No | Small counts, for example emails queued, emails sent, photos purged |
| `error` | Text | No | Up to 500 characters |

| Index | Why |
| --- | --- |
| `name + runDate` unique | A second call on the same day does nothing unless the first failed or got stuck |
| `startedAt` with a 90-day time-to-live | Old records are removed |

## 5. Option lists and constants

All of these live once in `shared/src/constants.ts` and are used by the database, the API and the screens.

### 5.1 Short option lists

| Used in | Values |
| --- | --- |
| `side` | `bride`, `groom` |
| `role` | `owner`, `organizer` |
| `theme`, `card.design` | `celebration`, `traditional`, `royal` |
| `websiteStatus` | `draft`, `published` |
| `organizerInvites.status` | `pending`, `accepted`, `cancelled`, `expired` |
| `invite.status` | `notSent`, `sent`, `failed` |
| `rsvp.status` | `pending`, `yes`, `no` |
| `repliedByType`, `uploadedByType` | `guest`, `user` |
| `emailQueue.type` | `verifyEmail`, `resetPassword`, `organizerInvite`, `guestInvitation`, `rsvpReminder`, `photoDeletionNotice` |
| `emailQueue.status` | `queued`, `sending`, `sent`, `failed` |
| `emailQueue.trigger` | `system`, `auto`, `manual` |
| `tasks.status` | `todo`, `inProgress`, `done` |
| `vendors.status` | `shortlisted`, `booked`, `cancelled` |
| `photos.source` | `family`, `photoLink`, `app` |
| `jobRuns.status` | `running`, `succeeded`, `failed` |
| `authTokens.type` | `verifyEmail`, `resetPassword` |

### 5.2 Expense categories (12)

| Value | Shown as |
| --- | --- |
| `venue` | Venue |
| `catering` | Catering |
| `decorFlowers` | Decor and flowers |
| `clothesJewellery` | Clothes and jewellery |
| `photoVideo` | Photography and video |
| `panditRituals` | Pandit and rituals |
| `musicEntertainment` | Music and entertainment |
| `giftsFavours` | Gifts and favours |
| `transport` | Transport |
| `invitationsPrinting` | Invitations and printing |
| `makeupMehndi` | Makeup and mehndi |
| `miscellaneous` | Miscellaneous |

### 5.3 Vendor categories (16)

`venue`, `caterer`, `decorator`, `photographer`, `videographer`, `makeupArtist`, `mehndiArtist`, `pandit`, `bandDj`, `tentHouse`, `transport`, `invitationPrinter`, `florist`, `jeweller`, `clothesTailor`, `other`.

### 5.4 Reserved website addresses

These cannot be used as a `slug`: `www`, `app`, `api`, `login`, `signup`, `admin`, `help`, `mail`, `p`, `g`, `static`, `assets`, `health`, `jobs`, `webhooks`, `support`, `blog`, `docs`.

### 5.5 Limits

These are the PRD limits. The service enforces the counts, because a database cannot limit how many records match a condition.

| Limit | Value |
| --- | --- |
| Owners per wedding | 2 |
| Organizers per wedding | 10 |
| Events per wedding | 30 |
| Schedule items per event | 30 |
| Guest families per wedding | 1,000 |
| Members per family | 50 |
| Tasks per wedding | 500 |
| Expenses per wedding | 1,000 |
| Vendors per wedding | 100 |
| Live streams per wedding | 5 |
| Events on the card | 5 |
| Photos per wedding | 1,000 (the `photoLimit` field and a setting) |

## 6. Relationships, deletion and integrity

### 6.1 What happens when something is deleted

MongoDB does not remove related records by itself. The services do it, in the order shown.

| When this is deleted | What happens to related data |
| --- | --- |
| An **event** | Its invitations are deleted. The event is removed from every vendor’s `eventIds` and from the card’s `eventIds`. `eventId` is removed from tasks, expenses and live streams that pointed to it. Its album’s photos move to the General album (the counts of both albums are updated) and the event album is deleted. Each family’s `rsvpSummary` is rebuilt |
| A **guest family** | Its invitations and its email history are deleted (all in one transaction for the family and invitations). Photos it uploaded stay, with `familyId` removed. Its link stops working at once |
| A **vendor** | `vendorId` is removed from expenses |
| An **expense**, **task**, **live stream** | Nothing else points to them, so only the record is deleted |
| A **photo** | The R2 files are deleted, then the record. The album’s `photoCount` and the wedding’s `photoCount` go down by one |
| An **organizer** (removed or leaves) | The membership is deleted. Tasks they owned keep the label: `ownerUserId` is replaced by `ownerName` holding their name. Things they created stay, since `createdBy` only records who did it. Their login still exists and they can create or join another wedding |
| An **organizer invite** | Only the record |
| A **user account** | Not possible while they are the last owner. Otherwise the membership is deleted as above, then the user, their sessions and their tokens |
| A **wedding** | See 6.2 |

### 6.2 Deleting a whole wedding

An owner confirms by typing the wedding name.

1. The wedding gets `deleteRequestedAt`. Guest pages, photo links and invitations stop working at once. Owners and organizers are logged out of that wedding.
2. The daily job (or a manual call) removes, in this order: the R2 photo and thumbnail folders, `photos`, `albums`, `invitations`, `emailQueue` (guest emails), `guestFamilies`, `tasks`, `expenses`, `vendors`, `liveStreams`, `events`, `organizerInvites`, `weddingMembers`, and finally the `weddings` record.
3. Every step is safe to repeat. A failed run continues from where it stopped, because each step simply deletes whatever is left.
4. The owner’s and organizers’ user accounts stay. They are removed only by their own account deletion.
5. Everything is gone within 7 days of the request.

### 6.3 What the database enforces, and what the service enforces

| Rule | Enforced by |
| --- | --- |
| Required fields, option values, length and number ranges | Mongoose validators |
| Unique email, slug, tokens, one invitation per pair, one membership per user, no duplicate email send | Unique indexes in MongoDB |
| One General album, one album per event, one pending invite per email | Partial unique indexes |
| Count limits (events, families, tasks and so on) | The service, before saving |
| RSVP count no more than family size | The service |
| `rsvpSummary` and album counts matching reality | The service, with a repair function |
| A referenced record belongs to the same wedding (for example the `eventId` on a task) | The service. Every lookup of the referenced record includes `weddingId` |
| Who may do what | Middleware and services (architecture document, section 7) |

## 7. Queries each screen needs

### 7.1 Access patterns

Every query includes `weddingId` (except lookups by a unique token or email).

| Screen or job | Query | Index used |
| --- | --- | --- |
| Login | `users` by email | `email` |
| Every request (logged in) | `weddingMembers` by `userId`, then `weddings` by `_id` | `userId`, `_id` |
| Slug check | `weddings` by `slug` | `slug` |
| Guest page | `guestFamilies` by `linkToken`; `weddings` by `_id`; `invitations` by `familyId`; `events` by `_id` in the invited list; `liveStreams` by `weddingId + visible` | `linkToken`, `_id`, `familyId + eventId`, `_id`, `weddingId + visible` |
| RSVP save | `invitations` one by `familyId + eventId`, update, then `invitations` by `familyId` to rebuild the summary, update the family | `familyId + eventId` |
| Dashboard | Two grouped queries (7.2), tasks counts, expense total, `emailQueue` counts | see 7.2 |
| Events list | `events` by `weddingId`, sorted by `date, startTime` | `weddingId + date + startTime` |
| Event detail guests | `invitations` by `weddingId + eventId`, then `guestFamilies` by `_id` in those families | `weddingId + eventId + rsvp.status`, `_id` |
| Guest list | `guestFamilies` by `weddingId` with filters, sort and paging, and a count with the same filter | the matching guest index |
| Invitation grid | One page of `guestFamilies`, plus `invitations` for those family IDs | `weddingId + familyId` |
| Daily reminders | `guestFamilies` due a reminder (7.3), then checks in code | `invite.status + remindersStopped + rsvpSummary.pending` |
| Email sending | `emailQueue` by `status = queued` and `scheduledFor <= now` | `status + scheduledFor` |
| Daily email cap | Count `emailQueue` with `status = sent` and `sentAt` today | `status + sentAt` |
| Photo album | `photos` by `weddingId + albumId`, newest first, paged | `weddingId + albumId + uploadedAt` |
| Photo retention | `weddings` where `date` is more than 335 days ago and no notice sent, or more than 365 days ago and not purged | `date` |
| Tasks list | `tasks` by `weddingId` with filters | `weddingId + status + dueDate` |
| Expenses list and summary | `expenses` by `weddingId`, grouped totals | `weddingId + date`, `weddingId + category` |
| Vendors list | `vendors` by `weddingId` with filters | `weddingId + category`, `weddingId + status` |
| Bounce report | `emailQueue` by `providerId` | `providerId` |

All read queries use `lean()` (plain objects, faster) and ask only for the fields they need. Lists use `skip` and `limit` with 50 per page, which is fine for at most 1,000 records per wedding.

### 7.2 Dashboard queries

Reply totals for each event and status (also used by the events list):

```
Invitation.aggregate([
  { $match: { weddingId } },
  { $group: {
      _id: { eventId: '$eventId', status: '$rsvp.status' },
      families: { $sum: 1 },
      people: { $sum: '$rsvp.count' } } }
])
```

Family and people totals, by side:

```
GuestFamily.aggregate([
  { $match: { weddingId } },
  { $group: {
      _id: '$side',
      families: { $sum: 1 },
      people: { $sum: '$members' },
      peopleConfirmed: { $sum: '$rsvpSummary.peopleConfirmed' },
      allReplied: { $sum: { $cond: [
        { $and: [ { $gt: ['$rsvpSummary.invited', 0] },
                  { $eq: ['$rsvpSummary.pending', 0] } ] }, 1, 0 ] } },
      noEmail: { $sum: { $cond: [ { $ifNull: ['$email', false] }, 0, 1 ] } } } }
])
```

Expense totals in one call:

```
Expense.aggregate([
  { $match: { weddingId } },
  { $facet: {
      total:      [ { $group: { _id: null,        spent: { $sum: '$amount' } } } ],
      byCategory: [ { $group: { _id: '$category', spent: { $sum: '$amount' } } } ],
      byEvent:    [ { $group: { _id: '$eventId',  spent: { $sum: '$amount' } } } ] } }
])
```

The app rounds the totals to 2 decimals. Task counts use one grouped query on `status` and `dueDate`.

### 7.3 Guest list filters and reminders

Reply status filters on the guest list use the summary:

```
// All replied
{ weddingId, 'rsvpSummary.invited': { $gt: 0 }, 'rsvpSummary.pending': 0 }
// No reply
{ weddingId, 'rsvpSummary.invited': { $gt: 0 }, 'rsvpSummary.yes': 0, 'rsvpSummary.no': 0 }
// Some replied
{ weddingId, 'rsvpSummary.pending': { $gt: 0 },
  $or: [ { 'rsvpSummary.yes': { $gt: 0 } }, { 'rsvpSummary.no': { $gt: 0 } } ] }
```

Families that may need a reminder (the daily job then checks the dates, the wedding’s reminder settings and its Published status in code):

```
GuestFamily.find({
  'invite.status': 'sent',
  remindersStopped: false,
  'rsvpSummary.pending': { $gt: 0 }
})
```

## 8. Consistency: atomic steps, races and repairs

A race happens when two requests change the same data at nearly the same moment. These are the places in Version 1 where that can matter, and how each is handled.

| Situation | How it is handled |
| --- | --- |
| Two guests upload photos at once near the 1,000 limit | The count is reserved in one atomic step that only succeeds if there is room (code below). Then the files are copied and the records saved. If a later step fails, the reserved count is given back |
| Two email workers pick the same queued email | A worker claims it with one update that only works while the status is still `queued`, and sets it to `sending`. The second worker gets nothing |
| The same email is queued twice | The unique `dedupeKey` rejects the second insert. The duplicate-key error is expected and ignored |
| Two people choose the same website address | The unique `slug` index lets only one succeed. The other gets “address taken” and suggestions |
| A generated token already exists | The unique index rejects it. The service generates a new one and tries again, up to 3 times |
| A family is ticked for an event twice | `insertMany` with `ordered: false` skips pairs that already exist (the unique index on `familyId + eventId`) |
| Two organizers edit the same record | Edits send only the changed fields and apply them with `$set`, so changes to different fields both stay. If they change the same field, the last save wins. The PRD has no conflict screen |
| A guest changes a reply while an organizer edits that family | The reply and the family fields are different fields, so both stay. `rsvpSummary` is rebuilt from the invitations after each reply, so it is always correct afterwards |
| A step fails halfway through a multi-record change | Only two changes use a **transaction**: creating a wedding (wedding, owner membership, General album) and deleting a family (family and invitations). Everything else is one record at a time, or can be repeated safely |

**Reserving photo count**

```
const reserved = await Wedding.findOneAndUpdate(
  { _id: weddingId,
    $expr: { $lte: [ { $add: ['$photoCount', n] }, '$photoLimit' ] } },
  { $inc: { photoCount: n } },
  { new: true }
);
if (!reserved) throw new AppError('PHOTO_LIMIT_REACHED', 422);
```

**Claiming an email**

```
const email = await EmailQueue.findOneAndUpdate(
  { _id: id, status: 'queued' },
  { $set: { status: 'sending' }, $inc: { attempts: 1 } },
  { new: true }
);
if (!email) return; // someone else has it
```

**Repairs.** Three stored numbers could drift if the server stopped at the wrong moment: `guestFamilies.rsvpSummary`, `albums.photoCount` and `weddings.photoCount`. A script, `npm run db:repair`, rebuilds all three from the real records for one wedding or all weddings. The daily job rebuilds the photo counts of any wedding that had a failed photo step.

## 9. Validation layers

Data is checked in four places, so a mistake in one still cannot save bad data.

| Layer | Checks | Failure answer |
| --- | --- | --- |
| Zod (API) | Shape, types, lengths, formats, removes unknown fields | 400 or 422 with field messages |
| Service | Rules that need other records: limits, same-wedding references, RSVP count, roles | 422 or 403 with a code |
| Mongoose | Required fields, options, ranges, lengths, trimming, lowercase, defaults | A validation error, turned into 422 |
| MongoDB indexes | Uniqueness | A duplicate-key error, turned into 409 |

**Mongoose settings for every model**

- `strict: true`, so a field not in the schema is dropped.
- Validators also run on updates (`runValidators: true`), not only on creates.
- `passwordHash` and `tokenHash` are hidden by default (`select: false`) and removed from any JSON output, together with `__v`.
- Text fields use `trim`, emails use `lowercase`, and options use `enum` from the shared constants.
- Every model has `timestamps: true`.
- A small helper `forWedding(Model, weddingId)` adds the wedding filter to every query, as the architecture document requires.

## 10. Reference data and seed data

### 10.1 Mithila template

The template is code, not database records. It lives in `shared/src/templates/mithila.ts` as a list of 11 entries, each with a key, a name, a description and a hint about where it is usually held (PRD section 10). The keys are `mithila.sagun`, `mithila.tilak`, `mithila.haldi`, `mithila.mehndi`, `mithila.matkor`, `mithila.baraatDwarPuja`, `mithila.varmala`, `mithila.vivah`, `mithila.kohbar`, `mithila.vidai` and `mithila.reception`.

Applying it creates one `events` record for each entry with the wedding date, a start time of `10:00`, `needsDetails: true` and the `templateKey`, and one `albums` record for each. An entry whose key already exists in the wedding is skipped. The product owner will correct the list, and only this one file changes.

### 10.2 Development seed

`npm run db:seed` fills the development database with one demo wedding: 1 owner, 2 organizers, the 11 Mithila events with schedules, 60 families on both sides with a mix of replies, 20 tasks, 30 expenses across all categories, 8 vendors, 2 live streams and the albums. It always produces the same data. It refuses to run unless the database name is `mmm_dev`, so it can never touch production.

## 11. Data lifecycle and retention

| Data | Kept until | How it is removed |
| --- | --- | --- |
| `sessions` | 30 days after the last login | Time-to-live index |
| `authTokens` | Their expiry time | Time-to-live index |
| Account emails in `emailQueue` | 30 days after sending | Time-to-live index (account email types only) |
| `emailQueue.data` | Until the email is sent | Cleared when the status becomes `sent` |
| Guest emails in `emailQueue` | The wedding is deleted | Deletion job |
| Non-pending `organizerInvites` | 90 days after they ended | Daily job |
| `jobRuns` | 90 days | Time-to-live index |
| `photos` and R2 files | 1 year after the wedding date | Daily job (30-day notice first) |
| All other wedding data | The owner deletes the wedding | Deletion job (section 6.2) |
| `users` | The user deletes their account | Account deletion (section 6.1) |

## 12. Capacity

The free cluster holds 0.5 GB and allows 100 operations per second.

| Item | Count | Approximate size |
| --- | --- | --- |
| Families | 1,000 | 0.7 MB (about 0.7 KB each with the summary and search key) |
| Invitations | 5,000 | 1.3 MB (about 0.25 KB each) |
| Email records | 3,000 | 1.2 MB (about 0.4 KB each, after clearing `data`) |
| Events, tasks, expenses, vendors, streams, albums | About 2,200 | 0.8 MB |
| Photo records | 1,000 | 0.4 MB |
| Indexes for the above |  | About 3 MB |
| **A very large wedding** |  | **About 7.5 MB** |

This is roughly 60 very large weddings, or several hundred typical ones, in the free cluster. Photo files are in R2 and not counted here.

A guest page view uses about 5 reads. The dashboard uses about 6 grouped or counted queries. Both are far under the allowance. Keep the connection pool small (at most 10) and share one connection for the whole server.

## 13. Setup: connection, indexes and migrations

### 13.1 Connection

- One Mongoose connection, opened at startup. The server does not start if the database is unreachable.
- Settings: `maxPoolSize` 10, `serverSelectionTimeoutMS` 5,000, retryable writes on.
- The `/health` check pings the database.
- Two Atlas database users: one for development and one for production, each with read and write rights on its own database only. Keep a separate personal login for yourself in the Atlas website. The network access list is discussed in the architecture document, section 18.

### 13.2 Indexes

Indexes are defined in each model file, next to the fields. They are built automatically at startup (`autoIndex` on), which is fine at this size. A script, `npm run db:indexes`, runs `syncIndexes()` for every model so that an index removed from the code is also removed from the database. Run it after any change that removes or alters an index.

### 13.3 Migrations

When a deployed change needs existing data changed (a new required field, a backfill, rebuilding summaries), it is done by a small numbered script in `server/migrations`, for example `001-add-search-key.ts`.

- Applied migrations are recorded in a `migrations` collection by name.
- `npm run db:migrate` runs the pending ones in order, and is part of each deploy.
- Every migration can be run twice without harm, and has a test.
- Version 1 starts with no migrations, because the first deployed schema is the one in this document.

## 14. Personal data in the database

| Where | Personal data | Who sees it | Notes |
| --- | --- | --- | --- |
| `users` | Name, email | The user. Owners and organizers see each other’s names | Password is only a hash |
| `weddings` | Bride and groom names, city, date | Owners, organizers, and guests of that wedding |  |
| `guestFamilies` | Family name, phone, email, private note | Owners and organizers. Guests see only the greeting | The note and contact fields are never in a guest response |
| `organizerInvites` | Name, email | Owners |  |
| `emailQueue` | Email address, subject, small data | Owners and organizers (guest emails) | `data` is cleared after sending. Account emails are removed after 30 days |
| `vendors` | Contact details of businesses and people | Owners and organizers |  |
| `photos` | Uploader name and the photos themselves | Holders of a link, owners and organizers | Photos are in R2. Location data is removed before upload |

**Rules.** Personal fields are never written to logs. CSV exports are available to owners and organizers only. Everything above is removed by the deletion rules in section 6 and the retention rules in section 11. Use the encryption at rest and TLS that Atlas provides, and check these settings when you create the cluster. A fuller privacy policy is planned for a later version, as the PRD says.

## 15. Testing the database layer

These tests use an in-memory MongoDB run as a single-node replica set, because transactions need one.

| Test | What it proves |
| --- | --- |
| Schema tests for every model | Required fields, options, number ranges, lengths, trimming and lowercase work, and unknown fields are dropped |
| Unique index tests | Duplicate email, slug, family token, photo token, invitation pair, `dedupeKey`, second General album, second pending invite for one email, and a second owner membership for one user are all rejected |
| Wedding isolation test | The `forWedding` helper cannot return another wedding’s data |
| Summary rebuild test | After random sequences of replies, tick and untick of events, the stored `rsvpSummary` always equals the summary computed from the invitations |
| Photo cap race test | 20 uploads at once with 5 places left give exactly 5 successes, and the count never passes the limit |
| Email claim race test | Two workers claiming the same email give exactly one sender |
| Deletion tests | Deleting an event, a family, a vendor, an organizer and a whole wedding leaves no orphan records and keeps the counts correct. Re-running the wedding deletion half-way is safe |
| Migration tests | Each migration works on old-shape data and is harmless when run twice |
| Seed test | The seed creates the expected counts and refuses to run on the wrong database |

## 16. Interview notes

| Question | A short answer |
| --- | --- |
| How did you design the schema? | I listed the screens and the queries they need, then chose embed or reference for each relationship. The result is 17 collections with a wedding ID on every wedding record |
| Embed or reference? | I embedded things that are always read together and small (the schedule inside an event, settings inside the wedding). I referenced things that are counted and filtered on their own (invitations) |
| What is denormalization and why use it? | Storing a copy of derived data to make reads cheap. The reply summary on each family avoids joins for the guest list. The cost is keeping it correct, so I rebuild it after every change and have a repair script |
| How do indexes work, and how did you choose them? | They let the database jump to matching records instead of scanning. I put the wedding ID first in compound indexes because every query filters by it, then the filter and sort fields |
| Unique and partial indexes? | Unique indexes enforce rules like one invitation per family and event. Partial ones apply only to some records, for example one pending invite per email, or one General album per wedding |
| TTL indexes? | They delete records automatically after a time. I use them for sessions, tokens and old logs |
| How do you avoid race conditions? | Atomic operators and conditional updates: the photo cap uses one update that only succeeds if there is room, and the email claim only works while the status is queued |
| When do you use transactions? | Rarely: when several records must change together, such as creating a wedding with its owner and first album |
| What is the aggregation framework? | A pipeline of steps (match, group, and so on) that runs in the database. The dashboard uses it for counts and totals |
| How do you change the schema safely? | Small, repeatable migration scripts, tracked in the database, run at deploy, each with a test |

## 17. Decisions made here and open items

### 17.1 Decisions this document made that the PRD did not state

| # | Decision | Reason |
| --- | --- | --- |
| 1 | When an event is deleted, its album’s photos move to the General album | No photo is lost when an event is removed |
| 2 | When an organizer is removed, their tasks keep their name as plain text | Tasks do not become ownerless |
| 3 | When a family is deleted, its email history is deleted and its uploaded photos stay | The photos belong to the wedding, the emails to the family |
| 4 | Account emails are removed 30 days after sending | Saves free-tier space and holds less personal data |
| 5 | Dates are stored as text and times as `HH:mm` | No time zone mistakes |
| 6 | Every stored photo is a JPEG, because the phone converts and resizes before upload | One format, simpler handling |
| 7 | The reply summary is stored on each family | Cheap guest list filters |

### 17.2 Open items

1. Confirm that the time-to-live and partial indexes in section 4 are created without problems on the free Atlas cluster when you first run the index script.
2. Decide later whether owners should be able to export a whole wedding as one file. It is not in Version 1.
3. Review the Mithila entries in `shared/src/templates/mithila.ts` after you correct the PRD list.
