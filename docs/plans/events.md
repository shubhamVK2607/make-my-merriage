# Plan: Events and schedules (backend and screens)

> **Status: approved on 3 December 2026.** Answers 1 to 11: yes, as recommended. Owner's changes (draft 2): `DELETE` answers 204
> for a missing event **and** for another wedding's event, and deletes nothing; a template run twice at the same moment retries and
> skips; Stage B is split into **B1** and **B2**; Stage B adds hover lift, a sliding panel and visible focus outlines.
> **Final design, 13 December 2026:** the events list has no couple banner (replaces question 8), and the detail page has a white header card with chips, then the Schedule and Venue cards side by side (replaces the hero and info cards in 2.4); see `decisions.md`, "Events, final design". Sections 2.2 and 2.4 below keep the earlier wording.
> **Grid and template, 13 December 2026:** the events list is a grid of cards with a journey strip, an Add card and a card menu (replaces the timeline in 2.2), and the Mithila template has 5 combined events instead of 11 (replaces PRD 10 for the template; the "11" in this plan now means 5); see `decisions.md`, "Events, grid of cards".
> Built in three steps: **Stage A** is the backend (shared and server, with their tests). **Stage B1** (events list, add and edit
> panel, template) and **Stage B2** (detail page, schedule, delete, duplicate, dashboard) are the screens; each starts only after the
> owner says "go".

*Draft 2 · 3 December 2026 · Sources: PRD 4, 7.4, 7.5, 7.14 (PHOTO-1), 7.18 (GEN-3, GEN-4, GEN-7), 10, 13 (A2), 14; Architecture 5.3,
5.6, 13.1 to 13.3; Database 2, 4.7, 4.15, 6.1, 6.3, 8, 10.1; API 2.3 to 2.6, 3, 6 (`Dashboard`), 8, 16.2, 16.3; `docs/decisions.md`;
plans `auth.md`, `dashboard.md`, `setup.md`; the 19 Stitch frames "Events - Filled / Empty / Just added from template / Loading /
Load error / Limit reached / Add panel (Empty, Filled, Field errors, Saving, Server error) / Edit template event (Haldi)" and
"Event detail - Schedule empty / Schedule filled / Adding item inline / Item field errors / Delete confirmation / Event not found".*

---

## Context

A wedding now exists after setup, but `/app/events` and `/app/events/:id` are placeholders and the dashboard's event row is dummy data.
This feature lets owners and organizers add their ceremonies (by hand or with the Mithila template), edit them, give each one a
schedule, and delete them. Each event gets its own photo album at the moment it is made (PHOTO-1), using the `albums` collection that
setup already built. The dashboard's "Upcoming events" row and its "Add events" checklist step start using the real events.

---

## 1. Goal and what is out of scope

**Goal.** A member opens **Events**, sees every event in date and time order, adds one in a side panel or adds the 11 Mithila events
in one click, opens an event to see its details and schedule, edits it, adds, edits and deletes schedule items, and deletes the event
after a confirmation. The server keeps one album per event in step with the events.

**In scope**
- Backend: the `events` model, `GET/POST /api/events`, `GET/PATCH/DELETE /api/events/:id`, `PUT /api/events/:id/schedule`,
  `POST /api/events/template/mithila`, and (question 6) `POST /api/events/:id/duplicate`. Event albums: create, rename, delete.
- Screens: the events list with all its states, the add and edit side panel, the event detail page with the schedule, the delete
  dialog, the "not found" page.
- Dashboard: "Upcoming events", the "Next" chip and the "Add events" checklist step use the real events (question 10).

**Out of scope (waits for other features, section 2.6):** the per-event guest list and its counts by name (EVT-8 list part),
`GET /api/events/:id/guests` and `guests.csv` (EVT-9), printing, real numbers in the delete warning, moving photos to General on
delete, clearing `eventId` from tasks, expenses, vendors, live streams and the card. Also out: phone layouts (bottom bar, full-screen
sheets), "added by / last edited by" (ORG-9), the general 300 per minute limit, the development seed.

**Frame text and elements not built** (invented or not in the PRD/API): "Production Schedule", "Events & Ceremonies" (we use
"Events"), "Export schedule", "Export PDF", "Timeline view", "N Guests" on list cards, "Day 01 •" headings, decorative icons per
event, "Riya & Aarav", the November 2025 sample dates, "Error 404 · Events", the "Add / Edit Schedule Item" and "New Schedule Item"
eyebrows, the spinning "Retrying..." label (the button just shows the normal loading state). "Venue TBD" becomes **"No venue yet"**
(plain words, GEN-5).

---

## 2. Screens, routes and behaviour

### 2.1 Routes

| Address | Guard | What it shows |
| --- | --- | --- |
| `/app/events` | `RequireAuth` → `RequireWedding` → `AppShell` (exists) | The events list. Loaded only when opened (React Router `lazy`, architecture 13.1) |
| `/app/events/:id` | same | The event detail page, also lazy. Sidebar keeps **Events** highlighted (already works) |

The two placeholder routes are removed. The add and edit panel has no address of its own (it lives in page memory, like the setup steps).

### 2.2 Events list (`/app/events`)

From "Events - Filled", inside the existing shell, 1120 px column (as the dashboard).
- **Couple banner** (question 8): burgundy gradient, couple names in the display font, "27 February 2027 · Patna" (from the existing
  `['wedding']` query).
- **Header:** "Events", line "Every ceremony, in date order.", buttons **Add Mithila events** (white, sparkle icon) and **Add event**
  (burgundy, plus icon).
- **Timeline:** a 2 px burgundy line on the left, events grouped by date with a heading "24 FEBRUARY 2027" and a dot. Each event is a
  white card that opens its detail page: burgundy date block (24 / FEB), name, clock icon + "4:00 PM – 7:00 PM" (or only the start
  time when there is no end time), pin icon + venue (or "No venue yet"), and a chevron. Hover and keyboard focus (section 2.7): the
  card lifts 2 px with a bigger shadow, the border turns burgundy and the chevron moves 2 px to the right.
  Events that need details show the pill **"Needs date and venue"** (frame "Just added from template", PRD EVT-4).
- Order: date, then start time, then the order they were added (EVT-3; the server sorts). So the 11 template events, which share a date and time, keep the template's order.

| State | What shows |
| --- | --- |
| Loading | 4 grey skeleton cards that pulse (`motion-safe:`), `role="status"` "Loading events" |
| Load error | One card: red circle icon, "Could not load events", "Something went wrong on our side. Please try again.", **Try again** |
| Empty | One card: calendar icon, "No events yet", "Start with the Mithila wedding ceremonies or add your own.", **Use the Mithila template** and **Add event** |
| Filled | The timeline |
| Just added from template | The timeline with the new events and their "Needs date and venue" pills. A screen-reader-only status says "11 events added". If every template event already exists: a grey notice "All Mithila events are already in your list." |
| 30 events | Both header buttons disabled; a grey notice "You've reached the limit of 30 events for this wedding. Remove an event to add another." |
| Template would pass 30 | Grey notice: "Adding the Mithila events would pass the limit of 30 events. Remove some events first." (question 5) |

### 2.3 Add and edit side panel

From the five "Add panel" frames and "Edit template event". A 480 px panel on the right over a dark backdrop (architecture 13.3:
side panel on desktop), title "Add event" or "Edit event", close button, a scrolling form, a footer with **Cancel** and **Save event**.
Escape, the close button and the backdrop close it (not while saving). It slides in from the right and out again (section 2.7).

| Field | Input | Rules (shared Zod schema) | Error text |
| --- | --- | --- | --- |
| Name | text, placeholder "e.g. Sangeet" | trimmed, 1 to 60 | "Enter an event name" / "Use at most 60 characters" |
| Date | native date picker (PRD 4) | real `YYYY-MM-DD`, years 2000 to 2099 | "Choose a date" |
| Start time | native time picker | `HH:mm` | "Choose a start time" |
| End time · Optional | native time picker | `HH:mm`, after the start time (question 3) | "End time must be after the start time" |
| Venue name · Optional | text, "e.g. Maurya Hotel" | up to 100 | "Use at most 100 characters" |
| Address · Optional | text, "Street, area, city" | up to 300 | "Use at most 300 characters" |
| Map link · Optional | url, link icon, "https://maps.google.com/..." | starts with `http://` or `https://`, a real web address, up to 500 (short `maps.app.goo.gl` links pass) | "Enter a full web address" |
| Description · Optional | 3-line text box, "Notes for guests or organizers" | up to 500 | "Use at most 500 characters" |
| Dress code · Optional | text, "e.g. Traditional" | up to 100 (P2, question 6) | "Use at most 100 characters" |

- "Optional" sits on the right of the label (the existing `labelAction` slot). No counters (none in the frames; `maxLength` stops typing).
- **Edit of a template event:** a pill at the top "Usually held at: both sides" (or "bride's side", "groom's side"), read from the
  shared Mithila template by `templateKey` (PRD 10: "a hint shown while editing").
- **Saving** (frame "Saving"): every field, Cancel and the close button are disabled; the button shows a spinner and "Saving...".
- **Edit sends only the changed fields** (database 8). Emptying an optional field sends `null`, which clears it.

| Answer | What the panel does |
| --- | --- |
| 201 or 200 | Close the panel, refresh the list (and the event), clear the dashboard cache. Add: stay on the list. Edit: stay on the detail page |
| `VALIDATION_ERROR` | Each message next to its field |
| `LIMIT_REACHED` | Close nothing; red banner "You can add up to 30 events." |
| `NOT_FOUND` (edit, the event was deleted meanwhile) | Close the panel and show the "not found" page |
| `SERVER_ERROR` or no connection | Red banner at the top of the form: "Something went wrong on our side. Please try again." Everything typed stays |

### 2.4 Event detail (`/app/events/:id`)

From the "Event detail" frames.
- Back link **← Events**.
- **Hero** (burgundy gradient): the event name in the display font, the description under it, the "Needs date and venue" pill when
  set, and on the right **Edit** (white) and **Delete** (white with red text), plus **Duplicate** if approved (question 6).
- **Info cards** (white, 3 px burgundy top border, round burgundy icon):
  Date "25 February 2027" with "Thursday"; Time "10:00 AM – 1:00 PM" with "3 hours" (only with an end time); Venue with the address
  and **Open map ↗** (only with a map link, opens a new tab, `rel="noopener noreferrer"`) or "No venue yet"; Dress code (only when set).
- **Schedule card:** heading "Schedule", pill "4 items", **Add item** on the right. Items in time order (question 2) on a burgundy
  line: time ("10:30 AM"), title, note in a smaller grey line, and **Edit item** and **Delete item** icon buttons with labels.
  - Empty: clock circle, "No schedule items yet", "Add the timings for this event.", **Add item**.
  - **Add item** opens one inline form above the list: Time (native time picker), Title ("e.g. Floral shower", up to 80),
    Note · Optional ("Short detail", up to 200), **Cancel** and **Save item**. **Edit item** turns that row into the same form.
    Only one form is open at a time. Errors: "Choose a time", "Enter a title", "Use at most 80 / 200 characters".
  - Every save, edit or delete of an item sends the whole list with `PUT /api/events/:id/schedule`. While it saves, the form's
    button shows "Saving..."; on failure a red line under the form says "Something went wrong on our side. Please try again." and the
    typed values stay. With 30 items, **Add item** is disabled with the line "An event can have up to 30 schedule items."
  - **Delete item** asks first (question 9): small dialog "Delete this item?", "‘Haldi ceremony begins’ will be removed.",
    **Cancel** / **Delete item** (red).
- **Delete event** (frame "Delete confirmation"): centred dialog, "Delete Haldi?", "Its details and schedule will be removed.",
  **Cancel** (stone) and **Delete event** (red). After 204: go to `/app/events` (replace), refresh the list and the dashboard. When guests
  exist, a second line is added (section 2.6).
- **Loading:** skeleton of the hero, the info cards and the schedule. **Load error:** the same error card as the list.
- **Not found** (`NOT_FOUND`, or a malformed id answering `BAD_REQUEST`): centred card, `event_busy`-style icon, "Event not found",
  "This event may have been removed or the link is incorrect.", **← Back to Events**.
- The detail refreshes every 30 seconds and on tab focus (API 16.2).

### 2.5 Dashboard with real events (question 10)

`useDashboard()` already merges the real wedding into the dummy answer (setup decision 15). With a **real** wedding it also reads
`['events']` (the same query as the list page) and replaces:
- `events.total` = number of events; `events.upcoming` = events with a date of today or later in India time, in date and time order,
  mapped to `DashboardEvent`: `invitedFamilies`, `peopleConfirmed` and `replies` from the event's `counts` (all 0 until guests exist),
  `needsDetails` as in question 4.
- `checklist.eventsAdded` = at least one event.

So the "N scheduled" count, the 4-card row with arrows, the "Next: Tilak in 35 days" chip and the empty state "Add your first event or
use the Mithila template" all follow the real events. Everything else on the dashboard stays dummy. With the development-only fake
wedding nothing changes (the whole answer stays dummy). Every event change clears `['events']` and `['dashboard']`.
When `GET /api/dashboard` is built, this merge is deleted.

### 2.6 What depends on features not built yet

| Item | Now | Later (with which feature) |
| --- | --- | --- |
| `counts` on every event (invited families, Yes, No, Pending, people confirmed) | Always all 0 (there are no invitations). The field is in the answer so the screens and types do not change later | **Guests**: one grouped query on `invitations` (database 7.2) fills it |
| Delete warning (EVT-7) | The design's text only: "Its details and schedule will be removed." | **Guests**: when `invitedFamilies` > 0, add "12 families are invited. 9 replies will be lost." from `counts` (API: "the screen has already warned") |
| Delete side effects (database 6.1) | Delete the event and its album | **Guests**: delete its invitations and rebuild each family's summary. **Photos**: move the album's photos to General first. **Tasks, expenses, live streams, vendors, card**: remove `eventId` / the id from lists. Each feature adds its line to `deleteEvent`, in the order of database 6.1, through its own service |
| Event guest list (EVT-8 list), `GET /api/events/:id/guests` | Not built, no section on the detail page (none in the frames) | **Guests**: a "Guests" card on the detail page with the four counts and the families under each |
| CSV / print (EVT-9, P1) | Not built | **Guests**: `GET /api/events/:id/guests.csv` and a **Download CSV** button |
| Album photos | Albums are made, renamed and deleted; each has 0 photos | **Photos**: uploads and the move to General on delete |
| Dashboard reply numbers per event | 0 from `counts` | **Guests** |

### 2.7 Motion and focus (owner's change 4)

- **Cards** (list cards in B1; schedule rows do not move): on hover and on keyboard focus, lift 2 px, bigger shadow, burgundy border,
  and the chevron arrow slides 2 px right. About 150 ms.
- **Side panel:** slides in from the right (about 200 ms) and slides out before it closes; the backdrop fades.
- **Dialogs** (B2): fade and scale in slightly.
- **Focus outlines:** every link, button, card and field shows a visible 2 px burgundy outline on keyboard focus (`focus-visible`),
  also on the dark hero (white outline there).
- **Reduce motion:** with "reduce motion" on, nothing moves: no lift, no slide, no arrow movement; the panel and dialogs appear and
  disappear at once (Tailwind `motion-safe:` and the existing `useReducedMotion`). Colour and border changes still show.

---

## 3. Endpoints

All under `/api/events`, after `requireAuth` and a new `requireWedding` (Member: the user has a wedding; otherwise `403 NOT_ALLOWED`).
`weddingId` always comes from the login. `Cache-Control: no-store`, origin check on changes. A malformed `:id` answers
`400 BAD_REQUEST` (API 3.2); another wedding's id answers `404 NOT_FOUND`.

| Method and path | Input | Success | Errors |
| --- | --- | --- | --- |
| `GET /api/events` | none | `200 { items: Event[] }` by date, start time, then the order added. Not paged | `NOT_LOGGED_IN`, `NOT_ALLOWED` |
| `POST /api/events` | `EventInput` | `201 Event` | `LIMIT_REACHED` (`details: { resource: 'events', limit: 30 }`), `VALIDATION_ERROR` |
| `GET /api/events/:id` | none | `200 Event` | `NOT_FOUND`, `BAD_REQUEST` |
| `PATCH /api/events/:id` | partial `EventInput` (`null` clears an optional field) | `200 Event` | `NOT_FOUND`, `VALIDATION_ERROR` (also end before the stored start) |
| `PUT /api/events/:id/schedule` | `{ items: ScheduleItemInput[] }` (0 to 30) | `200 Event` | `NOT_FOUND`, `VALIDATION_ERROR` |
| `DELETE /api/events/:id` | none | `204`, also when the event is gone or belongs to another wedding (nothing is deleted then) | `BAD_REQUEST` (malformed id) |
| `POST /api/events/template/mithila` | none | `201 { created: Event[]; skipped: string[] }` | `LIMIT_REACHED` (question 5) |
| `POST /api/events/:id/duplicate` (question 6) | none | `201 Event` named "Haldi (copy)" | `NOT_FOUND`, `LIMIT_REACHED` |

**Rules behind them**
- **Create:** count the wedding's events; at 30 → `LIMIT_REACHED`. Save the event (`needsDetails: false`, `createdBy` and
  `updatedBy` = the user, schedule sorted by time) and its album (name = event name) in **one transaction** (question 1).
- **PATCH:** only the fields sent change (`$set`), `null` → `$unset`. The end time is checked against the start time after merging with
  the stored values. If `date`, `startTime` or `venueName` is sent, `needsDetails` becomes false. If `name` changes, the album is renamed
  in the same transaction. If `schedule` is sent it replaces the whole schedule. `updatedBy` = the user.
- **PUT schedule:** items sorted by time; items with the same time keep the order they were sent in. Each item gets a new `_id`.
- **DELETE:** in one transaction, find the event by `_id` **and** `weddingId`, then delete it and its album (the other steps come
  later, section 2.6). If no event matches (already deleted, never existed, or another wedding's), nothing is deleted and the answer is
  still `204` (owner's change 1, API 2.8). This differs from the CLAUDE.md rule "another wedding's record answers 404"; recorded in
  `decisions.md`. Nothing leaks: the answer is the same whether the id exists elsewhere or not.
- **Template:** read the wedding date through `weddingsService`. Skip entries whose `templateKey` is already in the wedding. If the rest
  would pass 30 → `LIMIT_REACHED` and nothing is created (question 5). Otherwise create each event (wedding date, `10:00`,
  `needsDetails: true`, `templateKey`, the template's description) and its album in one transaction.
  **Two runs at the same moment** (owner's change 2): the unique `weddingId + templateKey` index (question 11) makes the slower
  transaction fail with a duplicate key error, which aborts it (nothing of it is saved). The service then starts again from the top:
  it reads the keys that now exist, skips them, checks the limit and tries again (up to 3 tries). So the second answer is normally
  `created: []` with all 11 keys in `skipped`, and each template event exists exactly once.
- **Duplicate:** copy every detail and the schedule; name = original name cut to fit + " (copy)"; no `templateKey`; `needsDetails` copied;
  a new album; limit checked.

**`Event` answer** (API 8): `id`, `name`, `date`, `startTime`, optional `endTime`, `venueName`, `address`, `mapLink`, `description`,
`dressCode`, `needsDetails`, optional `templateKey`, `schedule: { id, time, title, note? }[]`, `counts` (all 0 for now), `createdAt`,
`updatedAt`. Missing optional values are left out.

---

## 4. Database changes and transactions

No migration: `events` is new; `albums` already exists and gets event albums (its `weddingId + eventId` partial unique index is
already there).

### 4.1 `events` (model `Event`, `server/src/modules/events/events.model.ts`)

Every field of database 4.7: `weddingId`; `name` (1–60); `date` (`YYYY-MM-DD`); `startTime`, `endTime` (`HH:mm`); `venueName` (100),
`address` (300), `mapLink` (http/https, 500), `description` (500), `dressCode` (100); `needsDetails` (default false); `templateKey`;
`schedule` (up to 30 items, each with `_id`, `time`, `title` 1–80, `note` 200); `createdBy`, `updatedBy`; timestamps. Text is
trimmed, empty text is never stored.
Indexes: `weddingId + date + startTime`; `weddingId + templateKey`, **unique**, only when `templateKey` exists (question 11).

### 4.2 Event albums (in `albums`, through `photos.service`)

| Event change | Album change (same transaction) |
| --- | --- |
| Create, template, duplicate | One album per event: `weddingId`, `eventId`, `isGeneral: false`, `name` = event name, `photoCount: 0` |
| Rename | `name` follows (database 4.15) |
| Delete | The album is deleted. Later the photos feature first moves its photos to General and fixes both counts |

New functions in `photos.service.ts`: `createEventAlbums({ weddingId, events, session })`, `renameEventAlbum(...)`,
`removeEventAlbum(...)`. Every query includes `weddingId`. Album order on screen stays "worked out when reading" (database 4.15).

### 4.3 Transactions (question 1)

Database 8 lists only two transactions (create wedding, delete family). This plan adds three, for the same reason ("no event without
its album, no album without its event"): **create / duplicate** (event + album), **template** (up to 11 events + 11 albums),
**delete** (event + album, and later the other clean-up steps). A rename uses one too (event + album name). Like wedding create, they
use `mongoose.connection.transaction()`, which retries short network errors by itself, and `Event.init()` builds the indexes at startup.

**Count limit race:** two creates at the same moment with 29 events could make 31 (the count is checked before saving). Accepted at our
size (database 6.3 says the service enforces counts); noted in `decisions.md`.

---

## 5. New packages and settings

- **No new packages.** The side panel and dialogs use the browser's own `<dialog>` element (built-in focus handling and Escape);
  everything else is already installed.
- **No new settings.** Nothing to add to `.env`.

---

## 6. Files in build order

### Stage A: backend (shared and server, with their tests)

**Shared**
1. `shared/src/constants.ts`: `EVENT` limits (name 60, venue 100, address 300, map link 500, description 500, dress code 100,
   schedule title 80, note 200), `DATE_ONLY_PATTERN` and `TIME_PATTERN` (moved from the weddings model so both models share them),
   `EVENT_COPY_SUFFIX` (" (copy)", only if question 6 is yes).
2. `shared/src/schemas/event.ts`: `timeSchema`, `eventDateSchema` (real date, 2000–2099), `mapLinkSchema`, `scheduleItemSchema`,
   `createEventSchema` (end after start), `updateEventSchema` (every field optional; optional text accepts `null` = clear),
   `putScheduleSchema`, `idParamSchema`. Messages are `validation.*` keys. Export from `schemas/index.ts`.
3. `shared/src/api-types.ts`: `ScheduleItem`, `ScheduleItemInput`, `EventCounts`, `Event`, `EventInput`, `UpdateEventInput`,
   `TemplateResult`.
4. `shared/src/schemas/event.test.ts`.

**Server**
5. `server/src/middleware/requireWedding.ts`: Member check (`403 NOT_ALLOWED` without a wedding). `validate.ts`: `validateParams`
   (`BAD_REQUEST` for a malformed id).
6. `server/src/modules/events/events.model.ts` (`Event`); `server/src/config/models.ts` builds its indexes.
7. `server/src/modules/photos/photos.service.ts`: `createEventAlbums`, `renameEventAlbum`, `removeEventAlbum`.
8. `server/src/modules/weddings/weddings.service.ts`: `getWeddingDate(weddingId)` (for the template).
9. `server/src/modules/events/events.service.ts`: `listEvents`, `getEvent`, `createEvent`, `updateEvent`, `replaceSchedule`,
   `deleteEvent`, `applyMithilaTemplate`, `duplicateEvent`, `toEventAnswer`, and `countsFor(weddingId, eventIds)` returning zeros for now
   (the one place the guests feature changes).
10. `server/src/modules/events/events.controller.ts` and `events.routes.ts` (`/template/mithila` before `/:id`).
11. `server/src/app.ts`: mount `/api/events`.
12. `server/test/helpers.ts`: `patch`, `put`, `del` on the test browser, and `withWedding()` (signs up and creates a wedding).
13. `server/test/events.test.ts` (section 8).
14. `docs/decisions.md`: the Stage A rows (section 10, last row).

### Stage B1: events list, add and edit panel, template (client, with its tests). Starts only after you say "go"

15. `client/src/features/events/api.ts`: one function per endpoint.
16. `client/src/features/events/hooks/`: `useEvents` (`['events']`), `useEvent(id)` (`['events', id]`, 30-second refresh),
    `useSaveEvent` (create or update), `useSaveSchedule`, `useDeleteEvent`, `useApplyTemplate`, `useDuplicateEvent`. Every change clears
    `['events']` and `['dashboard']`.
17. `client/src/lib/format.ts`: `formatTimeRange`, `formatWeekday`, `durationParts` (hours and minutes, for "3 hours").
18. `client/src/components/`: `SidePanel.tsx` (right-hand `<dialog>`), `ConfirmDialog.tsx` (centred `<dialog>`, red confirm button),
    `TextAreaField.tsx` (like `TextField`, for Description). `client/src/test/browserStandIns.ts`: `showModal` / `close` stand-ins (jsdom
    has no `<dialog>` methods).
19. `client/src/features/events/EventsPage.tsx` and `components/`: `WeddingBanner`, `EventsHeader`, `EventsTimeline` (with `EventRow`),
    `EventsSkeleton`, `EventsEmpty`, `LoadErrorCard`, `EventFormPanel` (with `eventForm.ts`: form values to input, and the changed-fields
    diff, pure and tested), `NeedsDetailsPill`. Card hover and focus, sliding panel, focus outlines, reduce motion (section 2.7).
19a. `client/src/routes/router.tsx`: lazy `EventsPage` (the detail address keeps its placeholder until B2). `translation.json`:
    `events.*` and `validation.*` keys for B1. B1 client tests (section 8: `eventForm`, events page, add panel). `docs/decisions.md`:
    the B1 rows. In B1 the add panel is used for **add** only; **Edit** lives on the detail page and comes in B2 (the same panel).

### Stage B2: detail page, schedule, delete, duplicate, dashboard (client, with its tests). Starts only after you say "go"

20. `client/src/features/events/EventDetailPage.tsx` and `components/`: `EventHero`, `InfoCards`, `ScheduleCard` (with
    `ScheduleItemForm`), `DeleteEventDialog`, `EventNotFound`, `EventDetailSkeleton`.
21. `client/src/features/dashboard/hooks/useDashboard.ts`: merge the real events (section 2.5), with a small pure `toDashboardEvents()`.
22. `client/src/routes/router.tsx`: lazy `EventDetailPage`; remove the last placeholder.
23. `client/src/locales/en/translation.json`: a new `events.*` group and `validation.*` keys. No text inside components.
24. B2 client tests (section 8: detail, dashboard). `docs/decisions.md`: the B2 rows.

---

## 7. Rules and edge cases

| Case | What happens |
| --- | --- |
| Event dated before the wedding (Tilak) | Allowed (EVT-10) |
| Event more than 12 months from the wedding | Allowed. The P2 warning is not built now (question 6) |
| Event in the past | Allowed, listed normally; not on the dashboard's upcoming row |
| End time equal to or before the start time | `VALIDATION_ERROR` on `endTime` (question 3) |
| PATCH sends only `endTime: "09:00"` while the stored start is `10:00` | `VALIDATION_ERROR` on `endTime` (checked after merging) |
| `name: null` or `date: null` in PATCH | `VALIDATION_ERROR` (required fields cannot be cleared) |
| `mapLink: "maps.google/patna"` | "Enter a full web address" |
| Extra fields (`needsDetails`, `templateKey`, `weddingId`, `counts`) in a body | Removed by the schema |
| 31st event, 31st schedule item | `LIMIT_REACHED` / `VALIDATION_ERROR`. The screens disable the buttons first |
| Template applied twice | Second time: `created: []`, `skipped`: all 11 keys. The screen says "All Mithila events are already in your list." |
| A template event deleted, then the template applied again | It comes back (only existing keys are skipped, database 10.1) |
| Template with 25 events in the wedding | `LIMIT_REACHED`, nothing created (question 5) |
| Two template runs at the same moment | The unique index makes the slower transaction fail and roll back; the service retries, skips the events that now exist, and answers `created: []`, `skipped`: 11 keys. Each event exists once, with one album |
| Duplicate of a template event | Copy has no `templateKey`, so the template can still add the original key's event only if it was deleted |
| Rename an event | Its album is renamed in the same transaction |
| Delete an event twice, or open its page after | Second delete `204`, nothing deleted; the page shows "Event not found" |
| Another wedding's event id | `GET`, `PATCH`, `PUT`, duplicate: `404 NOT_FOUND`. `DELETE`: `204` and nothing is deleted (owner's change 1). Nothing changes in either wedding |
| `/app/events/abc` (not an id) | Server `400 BAD_REQUEST`; the page shows "Event not found" |
| Two people edit the same event | Only changed fields are sent, so different fields both stay; the same field: last save wins (database 8) |
| Two people edit the same schedule | The whole list is replaced, so the last save wins. Accepted (no conflict screen in the PRD) |
| User with no wedding calls `/api/events` | `403 NOT_ALLOWED` |
| Development fake wedding (`?devWedding=on`) | Events need a real wedding: the page shows the load error. The dashboard stays fully dummy |
| Hindi event names | Saved and shown as typed |
| Times | Stored `HH:mm`, shown 12-hour ("6:30 PM", GEN-2). Dates shown "25 February 2027" as elsewhere in the app |

---

## 8. Tests to write (few)

**Shared** — `event.test.ts`: trims the name and accepts Hindi; refuses 61 characters; refuses `24:00` and `7pm`; end before start is
an `endTime` error; `maps.google/patna` refused, `https://maps.app.goo.gl/x` accepted; in the update schema `venueName: null` stays
`null` while in the create schema it is "not set"; 31 schedule items refused; unknown fields removed.

**Server** — `events.test.ts` (in-memory replica set, as today):
- Create: `201`, `needsDetails` false, `counts` all 0, schedule sorted; exactly one album with that `eventId` and name.
- List: date then time order; another wedding's events never appear.
- PATCH: venue clears `needsDetails`; `null` removes `venueName`; rename renames the album; end before the stored start → `400`.
- PUT schedule: saved in time order; 31 items → `400`.
- Delete: event and album gone; second delete `204`; then `GET` → `404`.
- Template at the same moment: two runs started together → each template event and album exists exactly once; both answers are `201`. A second test forces the clash (the first look misses an existing Haldi): the insert runs twice, Haldi exists once, 10 are created and no album is left from the failed try.
- Template: 11 events on the wedding date at `10:00` with `needsDetails` and 11 albums; second call creates 0 and skips 11;
  with 25 events → `422 LIMIT_REACHED` and nothing new.
- Limit: the 31st create → `422` with `details: { resource: 'events', limit: 30 }`.
- **Rollback:** make the album step fail on purpose (spy) → no event is left.
- Access: logged out `401`; no wedding `403`; wedding B with wedding A's id → `404` on GET, PATCH, PUT and duplicate, `204` on DELETE,
  and A's event and album are unchanged;
  `abc` as id → `400`.
- Duplicate (if approved): "Haldi (copy)", no `templateKey`, own album.

**Client** (fake API, as in the setup tests; B1 = the first three bullets, B2 = the last two):
- `eventForm`: changed-fields diff sends only what changed and `null` for an emptied optional field.
- Events page: skeleton, then the timeline grouped by date; empty state buttons; load error and **Try again**; at 30 events both buttons
  disabled with the notice.
- Add panel: empty save shows the four messages from "Field errors"; a filled save sends the right body, closes the panel and the list
  refreshes; a server error keeps the values with the red banner.
- Detail: info cards and schedule; add an item sends the whole sorted list; delete item asks first; delete event opens the dialog and
  lands on `/app/events`; `NOT_FOUND` shows "Event not found".
- Dashboard: with a real wedding, the upcoming row shows the real events (past ones left out) and "Add events" is ticked.

All four checks (`npm test`, `npm run lint`, `npm run typecheck`, `npm run build`) must pass.

---

## 9. "Done" checklist (by hand)

**Browser** (`npm run dev`, open `http://localhost:5173`, log in as a user with a real wedding)
- [ ] **Events** in the sidebar opens `/app/events`: the couple banner, "Events", and the empty state ("Events - Empty").
- [ ] Reload with the server stopped: the load error card. Start it, **Try again**: the list loads.
- [ ] **Use the Mithila template**: 11 events on the wedding date at 10:00 AM, each with "Needs date and venue" and "No venue yet".
- [ ] **Add Mithila events** again: "All Mithila events are already in your list." and no new events.
- [ ] **Add event**, press **Save event** empty: the messages from "Add panel (Field errors)". Type an end time before the start time
      and `maps.google/patna`: those two messages.
- [ ] Fill it in ("Sangeet Night", a date, 7:00 PM – 11:00 PM, a venue): "Saving..." briefly, the panel closes, the event is in the
      right place by date and time.
- [ ] Open Haldi: back link, hero, info cards (Thursday-style weekday, "3 hours" once it has an end time), schedule empty state.
- [ ] **Edit**: the panel shows "Usually held at: both sides". Set a venue and time, save: the "Needs date and venue" pill is gone
      here and on the list.
- [ ] Rename Haldi to "Haldi Ceremony": the name changes everywhere.
- [ ] **Add item** three times with times out of order: they show in time order. Edit one, delete one (it asks first).
- [ ] Clear the venue in Edit and save: "No venue yet". Add a map link: **Open map** opens a new tab.
- [ ] **Delete** Haldi: "Delete Haldi?" with **Delete event**; after it you are on Events and Haldi is gone. Open its old address:
      "Event not found".
- [ ] Open `/app/events/abc`: "Event not found".
- [ ] Dashboard: the upcoming row shows your real future events (date order, arrows when more than 4), the "Next" chip names the first,
      and the checklist has "Add events" ticked. Change an event's date into the past: it leaves the row.
- [ ] Keyboard: Tab reaches every button; Escape closes the panel and the dialogs; focus returns to the button that opened them.

**Atlas** (database `mmm_dev`)
- [ ] `events`: your records with `weddingId`, `date` as text `YYYY-MM-DD`, times `HH:mm`, `needsDetails`, `templateKey` on template
      events, `schedule` items with `_id`, `createdBy` and `updatedBy`. No empty texts stored.
- [ ] `albums`: one record per event with its `eventId` and the same name (renamed with the event); the General album still there;
      a deleted event's album gone.
- [ ] Indexes on `events`: `weddingId_1_date_1_startTime_1` and the unique partial `weddingId_1_templateKey_1`.

**Checks:** `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` all pass, and `client/dist` still contains no `devWedding`.

---

## 10. Risks

| Risk | What could happen | What we do |
| --- | --- | --- |
| Clean-up steps forgotten when guests, photos, tasks and others are built | Orphan invitations, photos in a deleted album, tasks pointing to a gone event | `deleteEvent` lists every future step as a comment in database 6.1 order; section 2.6 here; each later plan must add its step and a deletion test |
| Event and album out of step | An event with no album (photos have nowhere to go) | Transactions (question 1) and a rollback test |
| Limit race | 31 events after two creates at the same moment | Accepted at our size, logged |
| `null` means different things | In create `null` means "not set", in PATCH it means "clear". Mixing them could wipe fields | Two schemas, a shared test for each meaning, and the client sends `null` only for an emptied field |
| Schedule overwrite | Two people adding items at the same time: one addition lost | Accepted (database 8: last save wins). The detail page refreshes every 30 seconds |
| `<dialog>` in tests | jsdom has no `showModal` | Small stand-ins in `browserStandIns.ts` |
| Dashboard mixes real and dummy data | Real events but dummy reply numbers elsewhere | Same as the header today; removed when `GET /api/dashboard` is built |
| Events past midnight | "9:30 PM – 2:00 AM" cannot be saved (question 3) | Leave the end time empty, or put the end in the description, until the rule changes |
| Frames disagree with each other | Different button styles, icon sides, form position | We pick one look (frame "Schedule filled" for the detail, "Add panel (Empty)" for the panel) and use only our tokens |
| `decisions.md` rows to add | — | `DELETE` answers 204 for another wedding's event (differs from the CLAUDE.md 404 rule); template retry after a duplicate key error; Transactions for event changes (q1); time-order only schedule (q2); end after start, no overnight (q3); `needsDetails` on the dashboard (q4); template all-or-nothing at the limit (q5); P1/P2 choices (q6); guest-dependent parts deferred (q7); couple banner (q8); schedule item delete confirm (q9); dashboard events merge (q10); unique `templateKey` index (q11); `requireWedding` answers `NOT_ALLOWED`; malformed id `BAD_REQUEST`; `counts` all 0 until guests; `DATE_ONLY_PATTERN` and `TIME_PATTERN` moved to shared; "No venue yet" instead of "Venue TBD"; frame text not built; `SidePanel`, `ConfirmDialog`, `TextAreaField` and the dialog test stand-ins; limit race accepted |

---

## 11. Questions for you (each with my recommendation)

**Answered on 3 December 2026: all 11 yes, as recommended.**

1. **Transactions for event changes.** Database 8 says only wedding create and family delete use a transaction, but the API says the
   album is made "in the same step" as the event. **Recommended:** a transaction for create, template, duplicate, rename and delete.
   *Reason: an event must never exist without its album, or the album without its event.*
2. **Reordering schedule items.** PRD EVT-2 says "reorder"; database 4.7 and API 8 say items are always kept in time order; the frames
   have no drag handles. **Recommended:** always in time order; to move an item, change its time; items with the same time keep the
   order they were added. *Reason: a schedule is read by time, so a manual order would fight the times.*
3. **Events that end after midnight.** All documents and the "Field errors" frame say the end must be after the start, but the
   "Limit reached" frame shows "Vivah 9:30 PM – 2:00 AM". **Recommended:** follow the documents now (same day only; leave the end empty
   for late events) and revisit with real users. *Reason: three documents and the error frame agree; the 2:00 AM row is sample data.*
4. **What "needs details" means on the dashboard.** Database 4.7: true for template events until date, time or venue is saved. The
   dashboard type (API 6) says "true when the venue is missing" and the card says "Needs venue". **Recommended:** store the flag as the
   database says (list and detail show "Needs date and venue"); the dashboard card shows "Needs venue" when the flag is true **or** there
   is no venue. *Reason: both documents stay true, and a hand-made event with no venue is also flagged on the dashboard.*
5. **Template at the 30-event limit.** **Recommended:** all or nothing: if the new template events do not all fit, nothing is added
   and the screen explains. *Reason: half a template is confusing and hard to finish later.*
6. **P1 and P2 items.**
   - Add the template to existing events (EVT-5, P1): **build now**. It costs nothing extra (the endpoint already skips existing ones)
     and the "Add Mithila events" button is in the frames.
   - Duplicate (EVT-6, P1): **build now**, as a third **Duplicate** button in the detail hero (not in the frames). *Reason: one small
     endpoint and one button, and families repeat similar ceremonies.* Alternative: leave it for later.
   - Dress code (P2 field): **build now**. It is in the frames and in the API.
   - 12-month warning (EVT-10, P2): **not now**. It is not in the frames; it can be a grey notice under the date later.
7. **Parts that need guests** (delete warning numbers, the event guest list, CSV and print, `/guests` endpoints). **Recommended:** as in
   section 2.6: `counts` are in every answer as 0, the delete dialog uses the frame's text, and the rest comes with the guests feature.
   *Reason: there are no families yet, so these would only ever show zeros.*
8. **Couple banner on the Events page.** It is in every list frame but not in the PRD. **Recommended:** build it (names, date, city
   from the existing wedding query). *Reason: cheap, uses existing data, and matches the design.* Alternative: leave it out.
9. **Deleting a schedule item.** The frames delete at once; PRD GEN-4 says every delete asks first. **Recommended:** a small
   confirmation dialog. *Reason: the PRD rule is general and the dialog already exists for events.*
10. **Dashboard once real events exist.** **Recommended:** as in section 2.5: the upcoming row, the "Next" chip and the "Add events"
    step use the real events; the rest stays dummy. *Reason: same approach as the header, and nobody sees fake events next to real ones.*
11. **Unique template index.** Database 4.7 has a plain index on `weddingId + templateKey` "to detect" template events.
    **Recommended:** make it unique (only when `templateKey` exists). *Reason: two clicks at the same moment can then never add Haldi twice.*

---

## Verification (how I will prove it works when building)

Stage A: run the shared and server tests, then `npm run lint`, `npm run typecheck`, `npm run build`, and report the real results.
Stage B1 and B2: the same four checks with the client tests, then you go through section 9 in the browser and in Atlas
(B1: the list, panel and template items; B2: the rest).
