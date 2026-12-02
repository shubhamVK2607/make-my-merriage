# Plan: Wedding setup (backend and screens)

> **Status: approved on 3 December 2026.** Answers 1 to 10 as recommended. **Stage A (backend) is built**; its decisions are in `docs/decisions.md`, "Wedding setup, stage A". Stage B (screens) starts only after the owner says "go".

*Draft 1 · 3 December 2026 · Sources: PRD 7.2, 9, 14; Architecture 5.6, 6, 7, 9.1; Database 4.4, 4.5, 4.15, 8, 9; API 2, 3, 4, 6;
plan auth.md 2.3; plan dashboard.md 4; the 11 Stitch frames "Setup - step 1 empty / step 1 filled / step 1 errors / past date /
address checking / step 2 address available / address taken / step 3 theme / saving / server error / success".*

---

## Context

Today every logged-in user is sent to `/app/setup`, which is a placeholder, so nobody can reach the planning app except with the
development-only fake wedding. This feature lets a new user create their wedding in three short steps. The server saves the wedding,
the owner membership and the General album together, `GET /api/auth/me` starts returning the wedding, and the existing guards then let
the user into `/app`. The dashboard header starts showing the real names, date and city.

---

## 1. Goal and what is out of scope

**Goal.** A logged-in user with no wedding fills three steps (Your wedding, Your website address, Pick a look), presses
**Create my wedding**, sees "Your wedding is ready", and goes to the dashboard. The server creates the wedding as **Draft** with a unique
address, the owner membership and the General album in **one transaction**.

**In scope**
- Backend: `Wedding` model, `WeddingMember` model (owner only), `Album` model (General only), `POST /api/wedding`, `GET /api/wedding`,
  `GET /api/wedding/slug-check`, a real `findWeddingForUser`, so `GET /api/auth/me` returns `wedding`.
- Screens: the 3-step flow at `/app/setup`, the live "Your wedding at a glance" card, the success screen, and every state in the frames.
- Dashboard: the header uses the real wedding's names, date and city. Everything else on the dashboard stays dummy.

**Out of scope:** the Settings page, `PATCH /api/wedding`, changing the address later (`PUT /api/wedding/address`), publishing,
theme changes after setup, organizers and invites, events and event albums, the photo token's use (link, QR), any other dashboard data,
the general limit of 300 requests per minute, and the `card` object on the wedding.

**Invented frame text that is not built:** "256-bit Secure Workspace", "bank-grade", "Workspace #", "Executive Wedding Logistics
Engine", "Curated for executive celebration planning", "Production ...", "Draft autosaves", "33% COMPLETED", "Final setup", the
"Draft" pill, "Need help?", "Logged in as". Top right shows only the round initials and **Log out**. The footer shows only
**Privacy policy** and **Terms**.

---

## 2. Screens, routes and behaviour

### 2.1 Routes

| Address | Guard | What it shows |
| --- | --- | --- |
| `/app/setup` | `RequireAuth` → `RequireNoWedding` (exists) | The 3-step flow. A user who already has a wedding is sent to `/app` (already works) |
| `/app/setup/done` | `RequireAuth` → `RequireWedding`, **no app shell** | The success screen (question 1). Reads the wedding from `GET /api/wedding` (already in the cache right after creating) |
| `/app` | unchanged | Dashboard, now with the real header |

The placeholder for `/app/setup` and the temporary `AccountBar` are removed. The `pages.setup` text stays for the page title.

### 2.2 The shared frame (desktop, 1024 px and wider)

Same frame as Log in: dark gradient panel 45% on the left, white panel 55% on the right (re-use the gradient, glows and `Logo` from
`BrandPanel`; the auth screens must look exactly as before).

**Left panel** (decoration, `aria-hidden`): logo and "Make My Marriage"; heading "Let's set up your wedding."; line
"It takes about two minutes. You can change everything later."; the 3 steps list (done = teal circle with a tick, current = white
circle with a burgundy dot, upcoming = outline circle with its number); the **glance card** at the bottom.

**Glance card** ("YOUR WEDDING AT A GLANCE"), updates as the person types:
- Nothing typed yet: three grey skeleton bars (frame "step 1 empty").
- Couple line in the display font: "Riya & Arjun". Only one name typed: just that name.
- "27 February 2027 · Patna" (long date with the existing `formatLongDate`). Missing parts are left out.
- A pill: teal "90 days to go" (1 day: "1 day to go"), teal "Wedding day is today", or grey "Date has passed" with a history icon.
- A thin line, then a globe icon and the website address. Shown from step 2 on, once the server has told us the address form
  (question 2). Struck through while the address is taken.

**Right panel:** top right the round initials (as in the sidebar's `UserRow`) and a text button **Log out**; a centred 440 px column
with "Step N of 3" and a 3-part bar (teal up to the current step); the step heading and subtitle; the form; Back (left) and the main
button (right). Footer: **Privacy policy** · **Terms**.

**Below 1024 px** (answer from the auth plan): the left panel, steps list and glance card are hidden. A small row at the top shows the
logo and "Make My Marriage" on the left, initials and Log out on the right. Inputs stay 48 px tall with 16 px text on phones.

### 2.3 Step 1: Your wedding

Heading "Your wedding", subtitle "Tell us who is getting married."

| Field | Input | Rules (shared Zod schema) | Error text |
| --- | --- | --- | --- |
| Bride's name | text, placeholder "Riya" | trimmed, 1 to 60 characters, any language | "Enter the bride's name" / "Use at most 60 characters" |
| Groom's name | text, placeholder "Arjun" | trimmed, 1 to 60 | "Enter the groom's name" / same |
| Wedding date | native date picker (PRD 4), calendar icon | a real `YYYY-MM-DD` date, year 2000 to 2099 (question 8) | "Choose the wedding date" |
| City | text, pin icon, placeholder "Patna" | trimmed, 1 to 80 | "Enter the city" / "Use at most 80 characters" |

- Hint under the date: "The main wedding day. You can add every other ceremony later."
- **Past date notice** (frame "past date"): when the date is before today in India, a grey box with an info icon under the date:
  "This date has already passed. You can still continue." It does not block. (A new `notice` tone on `Alert`, grey with an info icon.)
- **Continue** checks only this step's fields (React Hook Form `trigger`). Errors use the red border and the red line, as on Log in.
  No Back button on step 1.

### 2.4 Step 2: Your website address

Heading "Your website address", subtitle "Guests open their personal link on this address."

**Field "Wedding website link"**: the address form around the input, for example `https://` [riya-arjun-27feb] `.makemymarriage.com`
in subdomain mode, or `http://localhost:5173/` [riya-arjun-27feb] in path mode (question 2).

- **First suggestion.** When step 2 opens, the field is filled with `makeSlug(bride, groom, date)` from `shared/src/slug.ts`.
  If the person goes back and changes names or date, the suggestion is made again, **unless they typed the address by hand**.
- **Typing by hand.** As they type, letters become lowercase and spaces and other characters become single hyphens. Edge hyphens
  are only judged by the check, so typing is never blocked.
- **Checking.** 400 ms after typing stops, the client calls `GET /api/wedding/slug-check?slug=...`. An older answer that arrives late
  is ignored (the query key is the slug). A slug that is clearly invalid (shared `isValidSlug`) is not sent.

| State | What shows under the field | Continue |
| --- | --- | --- |
| Checking | grey spinner, "Checking if this address is free..." | disabled |
| Available | teal tick, "This address is available." | enabled |
| Taken (`reason: taken`) | red border, red "This address is already taken." then "Suggestions:" and up to 3 chips (question 3). A chip fills the field and checks it again | disabled (question 4) |
| Reserved | red "This address can't be used. Please choose another." | disabled |
| Invalid | red "Use 3 to 40 lowercase letters, numbers and hyphens. It can't start or end with a hyphen." | disabled |
| Check failed (no connection) | red "We couldn't check this address." and a **Try again** link | disabled |

**Field "Email for guest replies"** (mail icon), filled with the logged-in user's email, editable. Hint: "Guests can reply to
invitation emails at this address." Error: "Enter a valid email address" (existing key).

**Grey box with a link icon:** "Each family gets a personal link, like `<address>/g/sharma-x7k2m9qa`" (the address follows the field).

Buttons: **Back** (keeps everything typed) and **Continue**.

### 2.5 Step 3: Pick a look

Heading "Pick a look", subtitle "This is how your guests will see your wedding page. You can change it any time."

- **Three theme cards** in a row (`role="radiogroup"`, arrow keys move, each card `role="radio"`): a small sketch of a guest page in
  that theme's colours (PRD 7.12 colours, kept once in `client/src/themes`), the name and a short line: **Celebration** "Bright & playful",
  **Traditional Indian** "Warm & rooted", **Royal Floral** "Soft & elegant" (question 5). **Traditional Indian** is chosen at the start.
  The chosen card has a burgundy border and a small tick badge. On phones the cards are 3 narrow columns (they still fit at 360 px).
- **Welcome message for guests**, "Optional" on the right, a 3-line text box with the frame's example placeholder and a counter
  "0 / 500". Over 500 is stopped by `maxLength`.
- Buttons: **Back** and **Create my wedding** with an arrow.

**Saving** (frame "saving"): every field, card and Back are disabled; the button shows a spinner and "Creating your wedding...".
A second click sends nothing.

**Answers to Create**

| Answer | What the screen does |
| --- | --- |
| 201 | Put the wedding in the `['wedding']` cache, put the new `wedding` into `['me']`, then open `/app/setup/done` (replace). Then refresh `['me']` from the server in the background |
| `SLUG_TAKEN` (someone took it in the meantime) | Go back to step 2 with the "taken" state and the chips from `details.suggestions`. Everything else is kept |
| `SLUG_RESERVED` | Back to step 2 with the reserved message |
| `VALIDATION_ERROR` | Go to the first step that has a bad field and show each message next to its field |
| `ALREADY_HAS_WEDDING` (made in another tab) | Refresh `['me']`; the guard sends the user to `/app` |
| `SERVER_ERROR` or no connection | Red banner above the heading: "Something went wrong on our side. Please try again." Everything typed stays |
| `NOT_LOGGED_IN` | The existing rule: go to Log in with the "session ended" note |

### 2.6 The success screen (`/app/setup/done`)

From the "success" frame: a stone background and one white card in the middle (no left panel, also on desktop).
- A teal tick in a pale teal circle; "Your wedding is ready"; the couple's names in the display font, burgundy, italic;
  "27 February 2027 · Patna · 90 days to go" (or "Wedding day is today" / "Date has passed").
- A stone box with a globe icon, the `websiteUrl`, and **Copy** (turns into "Copied!" for 2 seconds; if the clipboard is not allowed,
  the text is selected instead).
- Three rows that are links: **Add your ceremonies** (`/app/events`), **Add your guest families** (`/app/guests`),
  **Invite everyone** (`/app/invitations`).
- A full-width **Go to your dashboard** button with an arrow, to `/app`.
- Footer: Privacy policy · Terms. Opening this address again later shows the same screen (harmless).

### 2.7 Dashboard header with the real wedding

- `useDashboard()` also reads `GET /api/wedding` when `me.wedding` is a **real** wedding, and replaces `dashboard.wedding` with
  `brideName`, `groomName`, `date`, `city`, plus `daysLeft` and `phase` worked out on the client (`daysFromToday`, India time).
  Everything else still comes from the dummy data. Screens keep reading only `useDashboard()`.
- **Dev switch:** `useWedding()` already prefers `me.wedding` over the fake one, so `?devWedding=on` only does something when there is
  no real wedding. With the fake wedding the header stays dummy. A test checks both.

---

## 3. Endpoints

All under `/api/wedding`, all after `requireAuth`. Standard error body, `Cache-Control: no-store`, origin check on POST.

| Method and path | Access | Input | Success | Errors |
| --- | --- | --- | --- | --- |
| `POST /api/wedding` | User with no wedding | `CreateWeddingInput` (API 6) | `201 Wedding` | `ALREADY_HAS_WEDDING` 409, `SLUG_TAKEN` 409 with `details.suggestions`, `SLUG_RESERVED` 422, `VALIDATION_ERROR` 400, `NOT_LOGGED_IN` 401, `ORIGIN_NOT_ALLOWED` 403 |
| `GET /api/wedding` | Member | none | `200 Wedding` | `NOT_FOUND` 404 when the user has no wedding, `NOT_LOGGED_IN` |
| `GET /api/wedding/slug-check?slug=` | User | query `slug` | `200 SlugCheck` | `VALIDATION_ERROR` if `slug` is missing or not text, `NOT_LOGGED_IN` |
| `GET /api/auth/me` (changed) | User | none | `200 Me`, now with `wedding: { id, slug, role, brideName, groomName }` when the user has one | unchanged |

**`CreateWeddingInput` rules** (`shared/src/schemas/wedding.ts`, messages are translation keys): `brideName`, `groomName` 1–60;
`date` a real date (year 2000–2099); `city` 1–80; `theme` optional, one of `THEMES`, default `traditional`; `slug` optional, trimmed,
lowercased, 3–40 and `SLUG_PATTERN` (a reserved word passes the schema and is refused by the service with `SLUG_RESERVED`, as API 3.2
says); `welcomeMessage` ≤500, `story` ≤1000, `tagline` ≤80, each optional, empty text or `null` means "not set"; `replyToEmail`
optional, the shared `emailSchema`. Unknown fields are removed.

**`Wedding` answer** (API 4): `id`, names, `date`, `city`, optional texts, `theme`, `slug`, `websiteUrl`, `replyToEmail`,
`websiteStatus` (`draft`), `reminderSettings` (defaults), `photos: { uploadsOpen: true, limit, count: 0 }`, `createdAt`, `updatedAt`.
`photoToken` is never sent here. Missing optional values are left out.

**`websiteUrl`**: `https://<slug>.<BASE_DOMAIN>` when `BASE_DOMAIN` is set, otherwise `<origin of BASE_URL>/<slug>` (architecture 8.1).

**`SlugCheck` answer**: `{ slug, available, reason?, suggestions?, websiteUrl }`. `websiteUrl` is the address this slug would have,
so the screen can show the right form in both modes (question 2: a small addition to API 4, logged in `decisions.md`).
`suggestions` only for `taken`.

**Suggestions** (question 3): take the slug, remove a trailing `-<number>`, then try `-2`, `-3` ... `-20` (shortening the base so the
result fits 40 characters), find which exist with **one** query (`slug: { $in: [...] }`), and return the first 3 free ones.

**When `slug` is left out of POST** (not used by our screen, but in the API): the server uses `makeSlug()` and the first free one of
`base`, `base-2`, `base-3` ...

---

## 4. Database changes and the one transaction

No migration: all three collections are new.

### 4.1 `weddings` (model `Wedding`, `server/src/modules/weddings/weddings.model.ts`)

Every field of database 4.4 **except the `card` object** (added with the card feature): names, `date` (text `YYYY-MM-DD`), `city`,
`welcomeMessage`, `story`, `tagline`, `theme` (default `traditional`), `slug`, `replyToEmail` (lowercase), `websiteStatus`
(default `draft`), `publishedAt`, `reminderSettings` (defaults from `REMINDER_DEFAULTS`, ranges from `REMINDER_RANGES`), `budgetTotal`,
`whatsappTemplate`, `photoToken`, `photoUploadsOpen` (true), `photoLimit` (from `PHOTO_LIMIT_PER_WEDDING`, passed in by the service),
`photoCount` (0), `photosNoticeSentAt`, `photosPurgedAt`, `deleteRequestedAt`, `createdBy`.
Indexes: `slug` unique, `photoToken` unique, `date`, `deleteRequestedAt` (partial, only when present).
The `card.imageToken` index is added with the card feature.

### 4.2 `weddingMembers` (model `WeddingMember`, `server/src/modules/organizers/organizers.model.ts`, question 7)

`weddingId`, `userId`, `role` (`owner` | `organizer`), `relationshipLabel` (optional, ≤40), `addedBy`. Indexes: `userId` unique,
`weddingId + userId` unique, `weddingId + role`. Only owners are created by this feature.

### 4.3 `albums` (model `Album`, `server/src/modules/photos/photos.model.ts`, question 7)

`weddingId`, `eventId` (optional), `isGeneral` (default false), `name` (1–60), `photoCount` (0). Indexes: `weddingId + eventId` unique
(partial, only when `eventId` exists), `weddingId` unique (partial, only when `isGeneral` is true). Only the General album is created
now; its name is "General" (a stored value, like the Mithila event names).

### 4.4 The transaction (`weddings.service.createWedding`)

1. **Before:** if `req.wedding` exists → `ALREADY_HAS_WEDDING`. If `slug` is given and reserved → `SLUG_RESERVED`.
2. `mongoose.connection.transaction(async (session) => { ... })` (it retries by itself on short network errors):
   - `Wedding.create([...], { session })` with the defaults, `replyToEmail` = input or the user's email, `photoToken` = 12 random
     characters (`server/src/lib/tokens.ts`, Node's secure random, alphabet without look-alike letters).
   - `organizersService.addOwner({ weddingId, userId, session })` → one `weddingMembers` record, role `owner`, `addedBy` = the user.
   - `photosService.createGeneralAlbum({ weddingId, session })` → one `albums` record.
3. **Duplicate key errors** (code 11000), read from the error's `keyPattern`:
   - `slug` → `SLUG_TAKEN` with suggestions (worked out after the transaction ended). If the server made the slug itself, it picks the
     next free one and tries again (up to 3 times).
   - `userId` (membership) → `ALREADY_HAS_WEDDING` (two creates at the same moment by the same user).
   - `photoToken` → new token and try again (up to 3 times, database 8).
4. If any step fails, nothing is saved: no wedding without an owner, no album without a wedding.
5. **Indexes must exist before the first transaction**, or a unique rule could be missed. At startup (after connecting) and in tests,
   the server calls `init()` on the three models, which builds their indexes and creates the collections.

`findWeddingForUser(userId)` becomes real: `organizersService.findMembership(userId)` (one indexed read), then `Wedding.findOne({ _id,
deleteRequestedAt: { $exists: false } })`, returning `{ id, slug, role, brideName, groomName }`. That is two small reads on every
logged-in request; fine at our size.

---

## 5. New packages and settings

- **No new packages.** Everything needed is already installed (Mongoose transactions, Zod, React Hook Form, TanStack Query, lucide).
- **No new settings.** `PHOTO_LIMIT_PER_WEDDING` (default 1000) and the optional `BASE_DOMAIN` already exist in `env.ts`.
  Nothing to add to your `.env`.
- Atlas: the free cluster is a replica set, so transactions work there as in the tests.

---

## 6. Files in build order

### Stage A: backend (shared and server, with their tests)

**Shared**
1. `shared/src/constants.ts`: `WEDDING` limits (names 60, city 80, welcome 500, story 1000, tagline 80, relationship label 40,
   album name 60, year 2000–2099), `GENERAL_ALBUM_NAME`, `SLUG_SUGGESTIONS` (count 3, try up to 20), `SLUG_CHECK_DEBOUNCE_MS` 400.
2. `shared/src/schemas/wedding.ts`: `dateOnlySchema` (real date), `slugSchema`, `createWeddingSchema`, `slugCheckQuerySchema`.
   Export from `schemas/index.ts`.
3. `shared/src/api-types.ts`: `CreateWeddingInput`, `Wedding`, `SlugCheck` (with `websiteUrl`).
4. `shared/src/schemas/wedding.test.ts`.

**Server**
5. `server/src/lib/tokens.ts`: `randomToken(length)`.
6. `server/src/lib/websiteUrl.ts`: `websiteUrl(slug)` from `BASE_DOMAIN` / `BASE_URL`.
7. `server/src/middleware/validate.ts`: also checks the query string. Express 5 does not allow replacing `req.query`, so the cleaned
   value goes on `req.validQuery`.
8. `server/src/modules/organizers/organizers.model.ts` (`WeddingMember`) and `organizers.service.ts` (`addOwner`, `findMembership`).
9. `server/src/modules/photos/photos.model.ts` (`Album`) and `photos.service.ts` (`createGeneralAlbum`).
10. `server/src/modules/weddings/weddings.model.ts` (`Wedding`).
11. `server/src/modules/weddings/weddings.service.ts`: `createWedding`, `getWedding`, `checkSlug`, `suggestSlugs`,
    `toWeddingAnswer`, and the real `findWeddingForUser`.
12. `server/src/modules/weddings/weddings.controller.ts` and `weddings.routes.ts` (`POST /`, `GET /`, `GET /slug-check`).
13. `server/src/app.ts`: mount `/api/wedding`. `server/src/server.ts`: build model indexes after connecting.
14. `server/test/wedding.test.ts` (section 8), and `server/test/setup.ts` / helpers build the indexes before tests.
15. `docs/decisions.md`: the Stage A rows (section 10, last row).

### Stage B: screens (client, with its tests). Starts only after you say "go"

16. `client/src/features/wedding/api.ts`: `createWedding`, `getWedding`, `checkSlug`.
17. `client/src/features/wedding/hooks/`: `useWeddingDetails` (`['wedding']`, only when there is a real wedding), `useCreateWedding`,
    `useSlugCheck` (debounced slug, query key `['slugCheck', slug]`).
18. `client/src/lib/format.ts`: move `initialsOf` here from `UserRow` (used by both); add `weddingCountdown(date)` → days left and
    phase (used by the glance card, success screen and dashboard header).
19. `client/src/components/Alert.tsx`: new `notice` tone (grey, info icon). `TextField`: allow a `prefix`/`suffix` text (for the address).
20. `client/src/features/auth/components/BrandPanel.tsx`: split out the dark frame (gradient, glows, logo) as `DarkPanel`, used by both.
21. `client/src/features/setup/`: `SetupPage.tsx` (one React Hook Form for all three steps, the current step in page memory, question 6),
    `components/SetupLayout.tsx`, `SetupSteps.tsx` (left list), `GlanceCard.tsx`, `StepProgress.tsx`, `TopBar.tsx` (initials and Log out),
    `StepWedding.tsx`, `StepAddress.tsx` (with `SlugField.tsx` and `SuggestionChips.tsx`), `StepLook.tsx` (with `ThemeCards.tsx`),
    `SetupDonePage.tsx`, and `slugInput.ts` (the typing clean-up, pure and tested).
22. `client/src/themes/`: the three themes' preview colours as CSS variables (PRD 7.12 values).
23. `client/src/features/dashboard/hooks/useDashboard.ts`: merge the real wedding into `wedding` (section 2.7).
24. `client/src/routes/router.tsx`: `/app/setup` → `SetupPage`; new `/app/setup/done` inside `RequireWedding`, outside `AppShell`.
    `PlaceholderPage`: drop the `account` option. Delete `AccountBar.tsx` (no longer used).
25. `client/src/locales/en/translation.json`: a new `weddingSetup.*` group and `validation.*` keys. No text inside components.
26. Client tests (section 8). `docs/decisions.md`: the Stage B rows.

---

## 7. Rules and edge cases

| Case | What happens |
| --- | --- |
| Two couples pick the same address at the same moment | Both checks say "available". The unique `slug` index lets one save; the other gets `SLUG_TAKEN` with fresh suggestions and goes back to step 2 with everything else kept |
| A user who already has a wedding opens `/app/setup` | `RequireNoWedding` sends them to `/app`. If they `POST` anyway (old tab), `409 ALREADY_HAS_WEDDING`, and the screen refreshes "me" so the guard moves them |
| Two creates by the same user at once (double click, two tabs) | The button is disabled while saving. On the server the unique `userId` index on memberships makes one transaction fail, so exactly one wedding, one membership and one album exist; the other answer is `ALREADY_HAS_WEDDING` |
| A past wedding date | Allowed (PRD WED-1 table). Grey notice under the date and a grey "Date has passed" pill. "Past" means before today in India time |
| Today's date | No notice. Pill "Wedding day is today" |
| Names in Hindi (`रिया`, `अर्जुन`) | Saved as typed (Unicode). `makeSlug` skips names without Latin letters; if both are Hindi the suggestion is `wedding-27feb` (decision 1 of the earlier list). The person can type their own |
| Address typed by hand | Lowercased; spaces and other characters become hyphens as typed; repeated hyphens become one. After that, it is never replaced by the automatic suggestion, even if the names change |
| Address check while typing | Waits 400 ms after the last key. A clearly invalid value is not sent. Answers for an older value are ignored. Continue stays disabled until the current value is "available" |
| A reserved word (`admin`, `app` ...) | The check says `reserved`; Create would get `SLUG_RESERVED` 422 |
| Address that changes from available to taken between step 2 and Create | Handled as the first row |
| Empty optional text (`welcomeMessage: ""`) | Counts as not set and is not stored (database 2) |
| Extra fields (`websiteStatus: "published"`, `photoToken`, `weddingId`) in the body | Removed by the schema. The wedding always starts as draft with a server-made token |
| `slug=<script>` or a very long value in the check | Answer `available: false, reason: invalid`. Nothing is looked up |
| Server or connection fails on Create | Red banner; all three steps keep their values; pressing Create again is safe (either no wedding was saved, or the retry gets `ALREADY_HAS_WEDDING` and the user is moved to `/app`) |
| Reload in the middle of the steps | Starts again at step 1 with empty fields (question 6). No autosave |
| Session ends while on the steps | The existing rule: Log in with the "session ended" note and `next=/app/setup` |
| Log out from the setup page | Same as the sidebar's Log out: clear the cache and go to Log in |
| Dev switch with a real wedding | Ignored: the real wedding wins in `useWedding()` |

---

## 8. Tests to write (few)

**Shared** — `wedding.test.ts`: trims names and accepts Hindi; refuses empty and 61-character names; refuses `2027-02-30` and
`27/02/2027`; lowercases the slug and refuses `-riya`; empty `welcomeMessage` becomes "not set"; unknown fields are removed.

**Server** — `wedding.test.ts` (in-memory replica set, as today):
- Create: `201`, `websiteStatus` draft, theme `traditional`, `replyToEmail` = the user's email, `websiteUrl` in path form, no `photoToken`
  in the answer; the database has exactly 1 owner membership and 1 General album, and a 12-character `photoToken`.
- `GET /api/auth/me` now includes `wedding`; `GET /api/wedding` returns it; without a wedding it is `404 NOT_FOUND`.
- Second create → `409 ALREADY_HAS_WEDDING`. Two creates at once by one user → one `201`, one `409`, and one of each record.
- Taken slug → `409 SLUG_TAKEN` with `suggestions` `[x-2, x-3, x-4]`; reserved → `422 SLUG_RESERVED`; no slug → the server makes one,
  and `-2` when that is taken.
- **Rollback:** make the album step fail on purpose (spy) → no wedding and no membership are left.
- Slug check: available, taken with suggestions, reserved, invalid; `401` when logged out.

**Client** (fake API, as in the auth tests):
- `slugInput`: `Riya Arjun!!` → `riya-arjun-`; `RIYA--x` → `riya-x`.
- Setup flow: empty Continue shows the four step-1 messages; a past date shows the notice; step 2 goes checking → available (fake timers),
  and taken shows chips that fill the field; Continue is disabled while checking and when taken; step 3 starts on Traditional and Create
  sends the right body; saving disables everything; a server error keeps the values; `SLUG_TAKEN` from Create returns to step 2.
- After a successful create: lands on `/app/setup/done` with "Your wedding is ready", never shows `/app` first, and **Go to your
  dashboard** opens `/app`.
- Dashboard header: a real wedding shows its names and city; the dev switch is ignored when a real wedding exists.

All four checks (`npm test`, `npm run lint`, `npm run typecheck`, `npm run build`) must pass.

---

## 9. "Done" checklist (by hand)

**Browser** (`npm run dev`, open `http://localhost:5173`, sign up as a new user)
- [ ] After sign up you land on `/app/setup`, step 1, with skeleton bars in the glance card. Top right: initials and Log out only.
- [ ] At desktop width it matches "Setup - step 1 empty" and "step 1 filled" (apart from the invented text listed in section 1).
- [ ] Press Continue with nothing typed: the four messages from "Setup - step 1 errors".
- [ ] Type names, a past date and a city: the glance card fills in live, the grey notice and "Date has passed" appear ("Setup - past date").
- [ ] Change to a future date: the notice goes, the pill says "N days to go".
- [ ] Continue: step 2 has the address filled in (`riya-arjun-27feb` style) and your email. You briefly see "Checking..." then
      "This address is available." The glance card now shows the address.
- [ ] Type `Riya Arjun` in the address: it becomes `riya-arjun`. Type `admin`: "can't be used". Type `ab`: the invalid message.
- [ ] Back to step 1, change the bride's name, Continue: the address follows the new name (if you had not typed it by hand).
- [ ] Step 3 starts on Traditional Indian. Arrow keys move between the cards. The welcome counter counts to 500.
- [ ] Stop the server, press Create: the red banner ("Setup - server error") and all values kept. Start it again and press Create.
- [ ] You see "Creating your wedding..." briefly, then "Your wedding is ready" with your names, date, city and address. **Copy** works.
- [ ] **Go to your dashboard** opens `/app`. The header shows your real names, date and city. The sidebar shows "Owner".
- [ ] Open `/app/setup` again: you are sent to `/app`.
- [ ] In a second browser (or private window), sign up as another user and try the same address: "This address is already taken."
      with chips `...-2`, `...-3`, `...-4`. Click one: it becomes available.
- [ ] At 360 px wide: no left panel, logo row on top, no sideways scrolling, theme cards fit.
- [ ] `/app?devWedding=on` while you have a real wedding: still your real names, no "Dev data" badge.

**Atlas** (database `mmm_dev`)
- [ ] `weddings`: your record with `websiteStatus: "draft"`, `theme`, `slug`, `replyToEmail`, `photoToken` (12 characters),
      `photoLimit: 1000`, `photoCount: 0`, `reminderSettings` with the defaults, `createdBy` = your user id. Dates as text `YYYY-MM-DD`.
- [ ] `weddingMembers`: one record, `role: "owner"`, your `userId`, `addedBy` = you.
- [ ] `albums`: one record, `isGeneral: true`, `name: "General"`, `photoCount: 0`, no `eventId`.
- [ ] Indexes: `weddings` has unique `slug` and `photoToken`; `weddingMembers` has unique `userId`; `albums` has the two partial unique ones.

**Checks:** `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` all pass, and `client/dist` still contains no `devWedding`.

---

## 10. Risks

| Risk | What could happen | What we do |
| --- | --- | --- |
| The jump from setup to the success page | Updating "me" while on `/app/setup` makes `RequireNoWedding` send the user to `/app` and skip the success screen | Update the caches and navigate in the same step, to a route outside `RequireNoWedding`. A client test checks `/app` is never shown first. Fallback if it still flickers: navigate first and update "me" in the next tick |
| Unique indexes not built before the first create | Two weddings with one slug, or a second General album | Build indexes at startup and in tests (`init()`), before any request |
| Address shown in the wrong form | In development the address is `http://localhost:5173/<slug>`, not `<slug>.makemymarriage.com` as in the frames | The server tells the screen the form (`websiteUrl` in the check, question 2). It switches by itself when `BASE_DOMAIN` is set at launch |
| Many checks while typing | Extra requests | 400 ms wait and no request for invalid values. The general limit is still out of scope (noted) |
| Express 5 `req.query` is read-only | The `validate` middleware cannot replace it | Put the cleaned value on `req.validQuery` |
| Mixing modules | Weddings code reaching into other modules' models | Memberships and albums only through `organizers.service` and `photos.service`, passing the transaction session |
| Two reads added to every logged-in request | Slower requests | Both are single indexed reads; fine at our size. A cache can come later |
| The native date picker looks different from the frame | The frame shows "27 February 2027" text | Accepted (PRD 4 asks for the native picker). The glance card shows the long form |
| `decisions.md` rows to add | — | `card` object not yet on `weddings`; `SlugCheck.websiteUrl` added; suggestion rule (`-2` … up to 3); General album name; date years 2000–2099; `req.validQuery`; models' module homes; indexes built at startup; success route `/app/setup/done`; Continue blocked unless available; steps kept in memory only; theme names; new `notice` alert tone and text field prefix/suffix; `AccountBar` removed; `initialsOf` moved; dashboard header merged on the client; invented frame text not built; glance address shown from step 2 |

---

## 11. Questions for you (each with my recommendation)

1. **Where the success screen lives.** It cannot stay on `/app/setup`, because as soon as "me" has a wedding the guard sends the user
   to `/app`. **Recommended:** its own address `/app/setup/done`, for users with a wedding, without the app shell.
   Alternative: keep it inside the setup page and update "me" only when a button is pressed (fragile: a tab refocus could skip it).
2. **How the address is shown in development.** The frames show `https://<slug>.makemymarriage.com`, but until launch the real address
   is `<site>/<slug>`. **Recommended:** the check answer also returns `websiteUrl`, and the field and glance card show that real form.
   The glance card shows the address from step 2 on. Alternative: always show the subdomain form (it would be wrong until launch).
3. **Which suggestions.** The frame shows `riya-arjun-27feb-2`, `riya-arjun-2027`, `riya-and-arjun`; the PRD and API say `-2`, `-3`.
   **Recommended:** follow the documents: the first 3 free of `-2`, `-3`, `-4` ...
4. **Continue on step 2 while the address is taken.** The "taken" frame shows Continue enabled. **Recommended:** disabled until the check
   says "available" (as the "checking" frame does), so Create rarely fails.
5. **Theme names.** The frames say Celebration, Traditional, Royal; the PRD says Celebration, Traditional Indian, Royal Floral.
   **Recommended:** the PRD names, with the frames' short lines ("Bright & playful", "Warm & rooted", "Soft & elegant").
6. **Where the current step is kept.** **Recommended:** in page memory only (no `?step=` in the address, no autosave). A reload starts
   again at step 1; the browser Back button leaves the page. Alternative: `?step=2` in the address, so Back moves between steps,
   but a reload on step 2 would still have lost the step 1 values.
7. **Which module owns the new collections.** **Recommended:** `weddingMembers` in `organizers` and `albums` in `photos` (architecture 5.6),
   reached only through their services, with the transaction session passed in. Alternative: keep all three in `weddings` for now.
8. **Wedding date range.** The documents only say "a past date is allowed". **Recommended:** any real date from 2000-01-01 to 2099-12-31,
   to catch typing slips like year 20277.
9. **Extra fields in the frames.** Step 2 has "Email for guest replies" and step 3 has "Welcome message for guests". Both are in the
   API input. **Recommended:** keep both, as in the frames (reply-to filled with your email; welcome message optional).
10. **Dashboard header.** **Recommended:** the client reads `GET /api/wedding` and puts the real names, date and city (and the days left
    worked out on the client) into the dummy dashboard answer. When `GET /api/dashboard` is built, this merge is deleted.

---

## Verification (how I will prove it works when building)

Stage A: run the shared and server tests, then `npm run lint`, `npm run typecheck`, `npm run build`, and report the real results.
Stage B: the same four checks with the client tests, then you go through section 9 in the browser and in Atlas.
