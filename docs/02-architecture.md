# Make My Marriage – System Architecture Document

*Version 1.0 draft · 22 November 2026 · Companion to PRD v1.1 · Status: Ready for review*

## 1. Purpose and how to read this document

The Product Requirements Document (PRD) says **what** Make My Marriage does. This document says **how** Version 1 is built: the technologies, how the parts fit together, how data is stored, how login and permissions work, and how each important flow runs.

It is written in simple language on purpose. Some parts end with an **Interview note**, a short summary you can practise saying out loud. Section 22 collects common interview questions with short answers.

**Scope.** Version 1 only, which means everything in section 7 of the PRD. Growth ideas for later versions are in section 23.

**Design goals**

| Goal | What it means here |
| --- | --- |
| Simple | One person can build, understand, test and deploy it |
| Cheap | Runs on free tiers while learning, with a clear list of what to pay for at launch |
| Safe | Guest details and photos stay private. One wedding can never see another wedding’s data |
| Fast on phones | The guest page loads quickly on a weak connection |
| Ready to grow | Clean modules, so new features (Hindi, vendor discovery, WhatsApp) fit in without a rewrite |

**Five rules that guide every choice**

1. One codebase and one server (a monolith).
2. The server decides. The browser only shows things. Every rule is checked on the server, even if the screen also checks it.
3. Every record belongs to a wedding, and every query is limited to one wedding.
4. Free tiers have limits, so the design uses settings and queues instead of hoping the limits are never reached.
5. Nothing is tied to one hosting company, so we can move later.

## 2. Big picture

### 2.1 The parts and how they connect

```
 Couple / organizers        Guest phone              GitHub Actions
 (React app, logged in)     (guest page, link)       (daily timer)
          |                       |                        |
          v                       v                        v
 +--------------------------------------------------------------+
 |            ONE NODE SERVER  (Express + TypeScript)           |
 |   API  |  rules  |  login  |  also serves the React app      |
 +--------------------------------------------------------------+
          |                       |                        |
          v                       v                        v
   MongoDB Atlas            Resend (email)          Cloudflare R2 (photos)
   all wedding data         sends invitations       private photo files
                                                           ^
                    browsers upload and view photos        |
                    directly, using short-lived links  ----+
```

### 2.2 Components

| Component | What it does | Where it runs |
| --- | --- | --- |
| React app | The planning app (couple and organizers) and the guest page, in one build | In the browser. The files are served by the Node server |
| Node server (Express) | Login, permissions, all rules, the API, serving the React app, running the daily jobs | Render web service |
| MongoDB Atlas | Stores users, weddings, events, guests, RSVPs, tasks, expenses, vendors, email queue, photo records | Atlas free cluster, Mumbai if available |
| Cloudflare R2 | Stores photo files and the card image | Cloudflare |
| Resend | Sends emails (invitations, reminders, password resets) | Resend |
| GitHub Actions | Calls the daily job, runs tests, takes the weekly database copy | GitHub |
| YouTube | Plays the live stream inside the guest page | Guest’s browser |

### 2.3 How a request travels (a guest taps Yes)

1. Sharma uncle’s phone sends the reply to the server, with the token from his link.
2. The server checks the request limits (too many requests from one place are slowed down).
3. The server checks the shape of the data (event, Yes or No, a whole number).
4. The server finds his family from the token. A wrong token gets a plain “not valid” answer.
5. The server checks the rules: the event is one of his, it has not passed, and the count is at most his family size.
6. The server saves the reply in MongoDB.
7. The server answers “saved”, and the phone shows the thank-you message.
8. The couple’s dashboard shows the new count the next time it refreshes, within about 30 seconds.

### 2.4 Four kinds of access

| Who | How they prove who they are | API area |
| --- | --- | --- |
| Owner or organizer | Login, then a secure session cookie | `/api/...` |
| Guest | A random token inside their personal link | `/api/guest/:token/...` |
| Anyone with the photo link or QR | A random photo token | `/api/photos/:photoToken/...` |
| The daily timer | A secret header known only to the server and GitHub | `/api/jobs/...` |

### 2.5 What is deliberately not in the design

| Left out | Why |
| --- | --- |
| Microservices | Too much to run and understand for one developer |
| A separate frontend host | One server serving everything is simpler and avoids cross-site problems |
| Redis or a message queue server | MongoDB can hold the email queue, and one server needs no shared cache |
| WebSockets | Refreshing every 30 seconds is enough and works on free hosting |
| A native mobile app | The responsive web app covers phones |

> **Interview note.** “It is a monolith: one Node and Express server that exposes a REST API and also serves the React build. Data is in MongoDB, files are in object storage, and email goes through an email API. I chose a monolith because one person can run it, and I organised the code in modules so it can be split later if needed.”

## 3. Tech stack and why

| Layer | Choice | Why | Alternative considered |
| --- | --- | --- | --- |
| Language | TypeScript for client, server and shared code | Catches mistakes early, widely asked for | Plain JavaScript |
| Runtime | Node.js, current LTS version | Standard, long support | Bun, Deno |
| Server framework | Express | Simple, shows every backend idea clearly | Fastify, NestJS |
| Client | React with Vite | You already know React. Vite is fast | Next.js |
| Routing | React Router | Standard for React apps | TanStack Router |
| Server data in the client | TanStack Query | Caching, refresh every 30 seconds, loading and error states | Plain fetch with state |
| Forms | React Hook Form with Zod | Less code, good validation | Formik |
| Validation | Zod, shared by client and server | One set of rules in both places | Joi, Yup |
| Styling | Tailwind CSS with CSS variables for themes | 3 themes become 3 sets of colour variables | CSS modules, MUI |
| Hindi later | react-i18next, all text in translation files | Add Hindi without rewriting screens | next-intl (Next.js only) |
| Database | MongoDB Atlas free cluster | Your preference, good for this data | PostgreSQL |
| Database library | Mongoose | Schemas, validation, simple queries | Native driver |
| Login sessions | express-session with connect-mongo | Sessions stored in MongoDB, easy “log out of all devices” | JWT |
| Password hashing | bcrypt, cost 12 | Most commonly asked about, safe | argon2 |
| Security headers | helmet | One line, many protections | Manual headers |
| Rate limiting | express-rate-limit, in memory | Enough for one server | Redis-based limits |
| Logging | pino | Fast, structured logs | console |
| Email | Resend | Simple API, free plan | Brevo, Amazon SES |
| File storage | Cloudflare R2 through the S3 client | Free 10 GB, no download charges | Cloudinary, Firebase Storage |
| Photo resizing | In the browser (browser-image-compression, HEIC conversion loaded only when needed) | Server stays light | Server-side sharp |
| QR code | qrcode library | Small and simple | Online service |
| Card image | html-to-image in the browser | Handles Hindi fonts and themes well | Server rendering |
| Daily jobs | GitHub Actions timer calls a protected endpoint | Free, and also wakes a sleeping server | Scheduler inside the server |
| Hosting | Render web service | One service for API and app, supports wildcard subdomains | Vercel, Railway, a VPS |
| DNS | Cloudflare, at launch | Free and fast | Registrar DNS |
| Tests | Vitest, Supertest, mongodb-memory-server, Playwright, axe | Rules, API and key flows | Jest |
| Quality tools | ESLint, Prettier, TypeScript strict mode | Consistent, safer code | None |
| CI | GitHub Actions | Free checks on every change | Other CI |
| Error tracking | Sentry free plan and an uptime monitor | You hear about problems quickly | Logs only |

**Versions.** Use the current Node.js LTS and the latest stable version of each package when the project starts, and pin them with the lock file. Check nodejs.org for the LTS version on the day you begin.

**Regions.** Atlas lists Mumbai among its free-tier regions. Confirm when creating the cluster, and use Singapore if Mumbai is not offered. Choose the Render region closest to India in the Render dashboard.

> **Interview note.** “I used TypeScript end to end with shared Zod schemas, so the client form and the server check the same rules. TanStack Query handles server state. For the database I used MongoDB with Mongoose.”

## 4. Project structure

One repository with three packages: `client`, `server` and `shared`, managed with npm workspaces.

```
make-my-marriage/
  package.json              workspaces and scripts
  .env.example              names of settings, no secrets
  .github/workflows/        ci.yml, jobs.yml, backup.yml
  shared/
    src/schemas/            Zod schemas used by client and server
    src/constants.ts        limits, categories, themes, roles
  server/
    src/
      server.ts             starts the server
      app.ts                builds the Express app
      config/               env.ts, db.ts
      middleware/           auth, requireRole, guestToken, validate,
                            rateLimit, errorHandler, requestLogger
      modules/
        auth/  weddings/  organizers/  events/  guests/  rsvp/
        invitations/  reminders/  guestPage/  liveStreams/
        photos/  tasks/  expenses/  vendors/  card/
          (each: routes, controller, service, model, tests)
      jobs/                 daily.ts and its tasks
      lib/                  email, storage, tokens, logger, time, errors
  client/
    src/
      main.tsx  App.tsx     start and top-level providers
      routes/               planning app routes and guest routes
      features/             one folder per module (components, hooks, api)
      guest/                the guest page and photo page
      components/           shared buttons, inputs, layout, tables, cards
      themes/               celebration.css, traditional.css, royal.css
      locales/en/           all English text
      lib/                  api client, query client, utils
```

**Conventions**

- A module owns its routes, rules and database code. Modules call each other only through services, never through each other’s models.
- Anything shared by client and server (field rules, limits, categories) lives in `shared` and is written once.
- Settings come only from environment variables, read in one file (`config/env.ts`) and checked at startup. The server refuses to start if a required setting is missing.
- Times are stored in UTC. The screens show India Standard Time.

**Daily commands**

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the server and the Vite dev server together. Vite sends `/api` calls to the server |
| `npm run build` | Builds the client and compiles the server |
| `npm test` | Runs unit and API tests |
| `npm run e2e` | Runs browser tests |
| `npm run lint` and `npm run typecheck` | Style and type checks |

In production there is only one process. Express serves the built client files and the API.

## 5. Backend design

### 5.1 Layers

Every module has four layers. A request flows down, and the answer flows back up.

| Layer | Job | Must not |
| --- | --- | --- |
| Route | Connects a URL and method to a controller, and lists the middleware to run first | Contain logic |
| Controller | Reads the request, calls one service function, sends the response | Talk to the database or hold business rules |
| Service | Holds the rules (for example, RSVP count limits) and decides what to save | Know about HTTP requests |
| Model | Describes the data and talks to MongoDB | Hold business rules |

**Example, saving an RSVP:** `PUT /api/guest/:token/rsvp` goes to the route, the route runs the guest token check and validation, the controller passes the data to `rsvpService.setReply()`, the service checks the rules and calls the `Invitation` model, and the controller returns `200`.

> **Interview note.** “I separated routes, controllers, services and models. That keeps business rules out of HTTP code, so I can test the rules without starting a server.”

### 5.2 What happens to every request, in order

1. `helmet` adds security headers.
2. The request logger gives the request an ID and starts timing it.
3. Compression is applied to responses.
4. The rate limiter checks the caller against the limits for that route.
5. The body parser reads JSON, with a 1 MB size limit.
6. The session middleware loads the login session, if there is a cookie.
7. The route runs its own middleware (login check, role check, guest token check, Zod validation).
8. The controller and service do the work.
9. If anything fails, the error handler turns it into a clean error response.
10. The logger records status and time.

### 5.3 Middleware list

| Middleware | Purpose |
| --- | --- |
| `requireAuth` | Needs a logged-in user. Loads the user and their wedding membership into the request |
| `requireRole('owner')` | Allows only owners. Organizers get a 403 |
| `guestToken` | Finds the family from the token, checks the wedding is Published, attaches the family and wedding to the request |
| `photoToken` | Finds the wedding from the photo token and checks uploads are open when needed |
| `jobSecret` | Allows the call only if the secret header matches |
| `validate(schema)` | Checks body, query and params with a Zod schema and removes unknown fields |
| `rateLimit(name)` | Applies the named limit (see section 14) |
| `originCheck` | For POST, PATCH, PUT and DELETE, rejects requests whose Origin header is not our own site |
| `errorHandler` | Converts errors to the standard error response and logs them |

### 5.4 Error handling

Every error answer has the same shape, so the client can handle all errors in one place.

```
{ "error": { "code": "RSVP_COUNT_TOO_HIGH", "message": "The count cannot be more than 5.", "details": [] } }
```

| Status | When | Example code |
| --- | --- | --- |
| 200 | Success with data |  |
| 201 | Something was created |  |
| 204 | Success with no data (delete) |  |
| 400 | Request is malformed | `BAD_REQUEST` |
| 401 | Not logged in | `NOT_LOGGED_IN` |
| 403 | Logged in but not allowed | `NOT_ALLOWED` |
| 404 | Not found, or an invalid guest link | `NOT_FOUND`, `LINK_INVALID` |
| 409 | Conflict (address taken, duplicate email) | `SLUG_TAKEN`, `EMAIL_EXISTS` |
| 422 | Data is valid in shape but breaks a rule | `RSVP_COUNT_TOO_HIGH`, `PHOTO_LIMIT_REACHED` |
| 429 | Too many requests | `RATE_LIMITED` |
| 500 | Our mistake | `SERVER_ERROR` |

**Rules.** Services throw an `AppError` with a code and status. Controllers never catch errors. Messages shown to users are in plain words. Stack traces and database details are never sent to the browser in production, but are logged with the request ID so the error can be found.

### 5.5 API conventions

- JSON only. Resource names are plural nouns, for example `/api/events` and `/api/guests/:id`.
- Methods: `GET` reads, `POST` creates or runs an action, `PATCH` changes part of a record, `DELETE` removes.
- Lists accept `?page=1&limit=50` and filters like `?side=groom&event=ID&status=pending`. The maximum `limit` is 100.
- List answers look like `{ "items": [...], "total": 142, "page": 1, "limit": 50 }`.
- Dates travel as ISO 8601 text in UTC. Money travels as a number in rupees with up to 2 decimals.
- IDs are the MongoDB ObjectId as text. Guest tokens are separate random text, never ObjectIds.
- No private data is cached: API answers carry `Cache-Control: no-store`.
- Every wedding-scoped route gets the wedding from the logged-in membership, never from the request body, so a user cannot ask for another wedding.

### 5.6 Modules

| Module | Responsibility |
| --- | --- |
| `auth` | Sign up, login, logout, password reset, email verification, account page |
| `weddings` | Wedding setup and settings, publish, theme, reminder settings, the dashboard numbers, preview as guest |
| `organizers` | Invite, accept, remove and list owners and organizers |
| `events` | Events, schedules, the Mithila template, per-event guest lists |
| `guests` | Families, bulk actions, the invitation grid, search and filters, CSV export |
| `invitations` | Personal links, WhatsApp text, sending invitation emails, email history |
| `rsvp` | The reply rules, used by the guest page and by organizers recording a reply |
| `reminders` | Reminder rules, manual sends, history, stop-reminders |
| `guestPage` | The read model for the guest page and the invalid-link and not-live states |
| `liveStreams` | YouTube links shown on the guest page |
| `photos` | Albums, upload links, confirm, view, delete, move, reset link, pause uploads, retention |
| `tasks` | Task list |
| `expenses` | Budget, expenses and summaries |
| `vendors` | The couple’s vendor list |
| `card` | Digital invitation card settings and card image storage |

### 5.7 Endpoint summary

Access key: **Public** = no login. **User** = logged in. **Member** = owner or organizer of the wedding. **Owner** = owner only. **Guest** = valid family token. **Photo** = valid photo token. **Job** = job secret.

| Module | Method and path | Purpose | Access |
| --- | --- | --- | --- |
| auth | `POST /api/auth/signup` | Create an account | Public |
| auth | `POST /api/auth/login` | Log in | Public |
| auth | `POST /api/auth/logout` | Log out | User |
| auth | `POST /api/auth/logout-all` | Log out of all devices | User |
| auth | `POST /api/auth/forgot` and `POST /api/auth/reset` | Reset password by email | Public |
| auth | `POST /api/auth/verify-email` | Confirm email | Public |
| auth | `GET, PATCH /api/auth/me` | Read or change own account | User |
| weddings | `POST /api/wedding` | Create the wedding (first time) | User |
| weddings | `GET, PATCH /api/wedding` | Read or change wedding details, theme, reminder settings | Member |
| weddings | `GET /api/wedding/slug-check` | Is this address free | User |
| weddings | `POST /api/wedding/publish` | Publish or unpublish the website, change the address | Owner |
| weddings | `DELETE /api/wedding` | Delete the wedding | Owner |
| weddings | `GET /api/dashboard` | Dashboard numbers | Member |
| weddings | `GET /api/preview/:familyId` | Guest page as a family sees it | Member |
| organizers | `GET /api/organizers` | List people and pending invites | Member |
| organizers | `POST /api/organizers/invites` | Invite by email | Owner |
| organizers | `POST /api/organizers/invites/:id/resend` and `DELETE /api/organizers/invites/:id` | Resend or cancel | Owner |
| organizers | `DELETE /api/organizers/:userId` | Remove a person | Owner |
| organizers | `GET /api/organizers/invites/by-token/:token` | Show invite details | Public |
| organizers | `POST /api/organizers/accept` | Accept an invite | User |
| organizers | `POST /api/organizers/leave` | Leave the wedding | Member |
| events | `GET, POST /api/events` | List or add events | Member |
| events | `GET, PATCH, DELETE /api/events/:id` | Read, change, delete | Member |
| events | `PUT /api/events/:id/schedule` | Replace the schedule items | Member |
| events | `POST /api/events/template/mithila` | Add the Mithila events | Member |
| events | `POST /api/events/:id/duplicate` | Copy an event | Member |
| events | `GET /api/events/:id/guests` | Families and replies for one event | Member |
| guests | `GET, POST /api/guests` | List (search, filters, sort, paging) or add a family | Member |
| guests | `GET, PATCH, DELETE /api/guests/:id` | Read, change, delete | Member |
| guests | `PUT /api/guests/:id/events` | Set the events a family is invited to | Member |
| guests | `GET /api/guests/grid` | Invitation grid data | Member |
| guests | `POST /api/guests/bulk` | Bulk action on selected families | Member |
| guests | `POST /api/guests/:id/regenerate-link` | New personal link | Member |
| guests | `PUT /api/guests/:id/rsvp/:eventId` | Record a reply for a family | Member |
| guests | `GET /api/guests/export.csv` | Export | Member |
| invitations | `POST /api/invitations/send` | Queue invitation emails (one, selected, all) | Member |
| invitations | `POST /api/invitations/preview` and `POST /api/invitations/test` | Preview or send a test to yourself | Member |
| invitations | `GET /api/emails` | Email history and status | Member |
| reminders | `POST /api/reminders/send` | Manual reminders (one, selected, all pending) | Member |
| guestPage | `GET /api/guest/:token` | Everything the guest page needs, in one call | Guest |
| rsvp | `PUT /api/guest/:token/rsvp` | Reply for one event | Guest |
| rsvp | `PUT /api/guest/:token/rsvp/all` | Same reply for every event | Guest |
| reminders | `POST /api/guest/:token/stop-reminders` | Stop reminder emails | Guest |
| guestPage | `GET /api/guest/:token/calendar/:eventId.ics` | Add to calendar file | Guest |
| photos | `GET /api/guest/:token/photos` | Albums and photos for a family | Guest |
| photos | `POST /api/guest/:token/photos/uploads` and `.../confirm` | Ask for upload links, then confirm | Guest |
| photos | `GET /api/p/:photoToken/photos` | Albums and photos through the photo link | Photo |
| photos | `POST /api/p/:photoToken/uploads` and `.../confirm` | Upload through the photo link | Photo |
| photos | `GET /api/photos/albums` and `GET /api/photos/albums/:id` | Albums and photos in the planning app | Member |
| photos | `POST /api/photos/uploads` and `POST /api/photos/confirm` | Upload from the planning app | Member |
| photos | `DELETE /api/photos/:id` and `PATCH /api/photos/:id` | Delete or move | Member |
| photos | `POST /api/photos/reset-link` and `PATCH /api/photos/settings` | New photo link, pause uploads | Member |
| liveStreams | `GET, POST /api/live` and `PATCH, DELETE /api/live/:id` | Manage streams | Member |
| tasks | `GET, POST /api/tasks` and `PATCH, DELETE /api/tasks/:id` | Manage tasks | Member |
| expenses | `GET, POST /api/expenses` and `PATCH, DELETE /api/expenses/:id` | Manage expenses | Member |
| expenses | `GET /api/expenses/summary`, `PUT /api/budget` | Totals, breakdowns, set the budget | Member |
| vendors | `GET, POST /api/vendors` and `PATCH, DELETE /api/vendors/:id` | Manage vendors | Member |
| card | `GET, PUT /api/card` | Card settings | Member |
| card | `POST /api/card/image-upload` | Upload card image for emails | Member |
| card | `GET /api/public/card/:cardToken.png` | Card image inside emails | Public |
| jobs | `POST /api/jobs/daily` | Run the daily jobs | Job |
| system | `GET /health` | Health check (also pings the database) | Public |

## 6. Database design

### 6.1 Collections

All IDs are MongoDB ObjectIds. Every collection except `users`, `sessions`, `authTokens` and `jobRuns` has a `weddingId`.

| Collection | Holds | Main fields |
| --- | --- | --- |
| `users` | People who log in | name, email (lowercase, unique), passwordHash, emailVerifiedAt, sessionVersion, createdAt |
| `sessions` | Login sessions (managed by connect-mongo, expire by themselves) | userId, sessionVersion, expires |
| `authTokens` | Password reset and email verification | userId, type, tokenHash, expiresAt, usedAt |
| `weddings` | One per wedding | brideName, groomName, date, city, welcomeMessage, story, tagline, theme, slug (unique), replyToEmail, websiteStatus, reminderSettings, budgetTotal, card settings, photoToken, photoUploadsOpen, photoLimit, photoCount, whatsappTemplate |
| `weddingMembers` | Who belongs to which wedding | weddingId, userId, role (owner or organizer), relationshipLabel, addedBy |
| `organizerInvites` | Invitations to organizers | weddingId, name, email, tokenHash, status, expiresAt, invitedBy |
| `events` | Events with their schedule inside | weddingId, name, date, startTime, endTime, venueName, address, mapLink, description, needsDetails, schedule (list of time, title, note), createdBy, updatedBy |
| `guestFamilies` | One per family | weddingId, familyName, greetingOverride, side, members, phone, email, note, linkToken (unique), invite (status, sentAt, lastError), firstOpenedAt, remindersStopped, reminderCount, lastReminderAt |
| `invitations` | One per family per invited event, holding the reply | weddingId, familyId, eventId, rsvp (status, count, repliedAt, repliedBy) |
| `emailQueue` | Every email, from queued to sent | weddingId, familyId, type, to, subject, data, dedupeKey, status, attempts, scheduledFor, sentAt, error, providerId |
| `tasks` | Task list | weddingId, title, description, ownerUserId, ownerName, status, dueDate, eventId |
| `expenses` | Expense list | weddingId, title, amount, category, date, eventId, vendorId, note |
| `vendors` | Vendor list | weddingId, name, category, contact fields, eventIds, amountAgreed, status, link, notes |
| `liveStreams` | YouTube links | weddingId, title, youtubeId, eventId, visible, note |
| `albums` | One per event plus General | weddingId, eventId (empty for General), name |
| `photos` | One per uploaded photo | weddingId, albumId, key, thumbKey, size, uploaderName, uploadedBy, source, uploadedAt |
| `jobRuns` | Log of daily job runs | name, runDate, status, summary |

The total budget, card settings and reminder settings live inside the `weddings` record, because there is only one of each per wedding.

### 6.2 How the records relate

```
users --< weddingMembers >-- weddings
                               |
   +-------+-------+-----------+----------+----------+----------+
   |       |       |           |          |          |          |
 events  guestFamilies  tasks  expenses  vendors  liveStreams  albums
   |       |                                                     |
   +--< invitations >--+                                        photos
   (one per family per invited event, holds the RSVP)
```

### 6.3 Sample records

A guest family:

```
{ "_id": "...", "weddingId": "...", "familyName": "Sharma Family",
  "side": "groom", "members": 5, "email": "sharma@example.com",
  "linkToken": "sharma-x7k2m9qa",
  "invite": { "status": "sent", "sentAt": "2027-01-05T03:30:00Z" },
  "remindersStopped": false, "reminderCount": 0 }
```

One invitation with the reply:

```
{ "weddingId": "...", "familyId": "...", "eventId": "...",
  "rsvp": { "status": "yes", "count": 4,
            "repliedAt": "2027-01-07T11:02:00Z", "repliedBy": "guest" } }
```

An event with its schedule:

```
{ "weddingId": "...", "name": "Baraat and Dwar Puja", "date": "2027-02-27",
  "startTime": "18:00", "venueName": "Riya’s village",
  "schedule": [ { "time": "18:00", "title": "Baraat arrives" },
                { "time": "19:00", "title": "Varmala" } ] }
```

### 6.4 Indexes

An index lets MongoDB find records quickly. Without these, every list would scan the whole collection.

| Collection | Index | Why |
| --- | --- | --- |
| users | `email` unique | Login and duplicate check |
| weddings | `slug` unique, `photoToken` unique | Address and photo link lookup |
| weddingMembers | `userId` unique, `weddingId + userId` unique | One wedding per user, find a user’s wedding |
| events | `weddingId + date + startTime` | Events list in order |
| guestFamilies | `linkToken` unique | Guest page lookup, the hottest query |
| guestFamilies | `weddingId + familyName`, `weddingId + side` | Search, sort and filter |
| invitations | `familyId + eventId` unique | One invitation per family per event |
| invitations | `weddingId + eventId + rsvp.status` | Event counts and dashboard |
| emailQueue | `status + scheduledFor`, `dedupeKey` unique, `weddingId + familyId` | Queue processing, no double sends, history |
| tasks | `weddingId + status + dueDate` | Task list and filters |
| expenses | `weddingId + date` | Expense list and totals |
| photos | `weddingId + albumId + uploadedAt` | Album view |
| authTokens, sessions | `expiresAt` as a time-to-live index | Removed automatically |

### 6.5 Design choices

| Choice | Decision | Reason |
| --- | --- | --- |
| Invitations | A separate collection, not inside the family record | Counts per event, filters and RSVP changes are simple queries, and one reply never rewrites the whole family |
| Schedule items | Inside the event | Always read with the event, at most 30 items |
| Settings with one copy per wedding | Inside the wedding record | No extra lookups |
| `weddingId` on every record, even invitations | Always present | Every query can be limited to one wedding without a join |
| Money | Number in rupees, 2 decimals, never negative | Matches the PRD |
| Deleting | Real deletion, done by order: children first, then the wedding, in a repeatable job | Simple and safe to repeat |

**Transactions** are used only where several records must change together: creating a wedding (wedding, owner membership, albums), and deleting a family (family and its invitations). Everything else is a single-record change, which MongoDB already does atomically.

### 6.6 Expected data size

| Item | A very large wedding |
| --- | --- |
| 1,000 families at about 0.6 KB | about 0.6 MB |
| 5,000 invitations at about 0.25 KB | about 1.3 MB |
| 3,000 email records at about 0.5 KB | about 1.5 MB |
| Tasks, expenses, vendors, events, photo records | about 1 MB |
| Indexes | about 3 MB |
| **Total** | **about 8 MB** |

The free cluster holds 0.5 GB, so roughly 50 very large weddings or several hundred typical ones. Photos are not in MongoDB.

> **Interview note.** “I kept RSVPs in their own collection linked to family and event, because I needed to count and filter by event. I embedded the schedule inside the event because it is always read with it. I added indexes on the fields I filter and sort by, and a unique index on the guest token for the hottest query.”

## 7. Login, permissions and data isolation

### 7.1 Login with sessions

1. Sign up checks the data with Zod, hashes the password with bcrypt (cost 12), and saves the user.
2. Login finds the user by email, compares the password with bcrypt, and starts a session.
3. The session is stored in MongoDB. The browser keeps only a random session ID in a cookie.
4. Every request with that cookie loads the session. The server then loads the user and their wedding role.
5. Logout destroys the session. **Log out of all devices** adds 1 to the user’s `sessionVersion`, so every older session stops matching.

| Cookie setting | Value | Reason |
| --- | --- | --- |
| Name | `mmm.sid` | Our own name |
| `httpOnly` | On | JavaScript in the page cannot read it |
| `secure` | On in production | Sent only over HTTPS |
| `sameSite` | `lax` | Other sites cannot make the browser send it with form posts |
| Lifetime | 30 days | Matches the PRD |

**Passwords.** At least 8 characters with a letter and a number. Wrong login attempts give the same message for an unknown email and a wrong password. **Reset** emails a random token (stored only as a hash, valid 60 minutes, single use). After a reset, all sessions of that user end.

### 7.2 Who can do what

The PRD permission matrix is enforced on the server, in the route files.

| Rule | How |
| --- | --- |
| Must be logged in | `requireAuth` |
| Owner only (organizers, address, publish, delete wedding) | `requireRole('owner')` |
| Owner or organizer | `requireAuth` alone, since membership is the check |
| Guest | `guestToken` middleware, and only the guest and photo routes |

One test file runs through every route as each kind of user (no login, organizer, owner, owner of another wedding, guest) and checks the answer. It is generated from the route list, so a new route without a test fails the build.

### 7.3 Data isolation between weddings

- The wedding ID always comes from the login (membership) or from the token, never from the request body or URL.
- Every lookup uses both the record ID and the wedding ID, for example `findOne({ _id, weddingId })`.
- A record from another wedding answers **404**, not 403, so no one learns that it exists.
- Models are used through a small helper that requires a wedding ID, so a developer cannot easily forget it.
- A test creates two weddings and tries to read, change and delete wedding A’s data as wedding B on every route.

### 7.4 Guest and photo tokens

| Item | Rule |
| --- | --- |
| Family token | A readable prefix from the family name (up to 12 letters and digits), a hyphen, then 8 random characters from an alphabet without look-alike letters. Example `sharma-x7k2m9qa` |
| Photo token | 12 random characters |
| Generation | From Node’s secure random generator, never from a counter or a name alone |
| Lookup | One indexed query on the token |
| Wrong, deleted or regenerated token | The same answer in every case, so nobody can tell which it was |
| Guessing | 8 random characters give about a trillion combinations, and rate limits (section 14) make guessing pointless |
| Regenerate | A new token replaces the old one, which stops working at once |
| Stored | The family and photo tokens are stored as plain text, because the couple must be able to copy the link again. Reset and invite tokens are stored only as hashes, because they are used once from an email |

### 7.5 What a guest can never reach

Other families, the budget, tasks, vendors, the private note, the guest list, email history, organizers, or any wedding setting. The guest page response is built from a fixed list of allowed fields, so a new field added to a model is never exposed by accident.

### 7.6 Cross-site safety

The app and API share one origin, so no cross-origin access (CORS) is enabled. Cookies use `sameSite=lax`, and the `originCheck` middleware rejects any changing request that does not come from our own site.

> **Interview note.** “I used session cookies stored in MongoDB rather than JWT, because I wanted to be able to end sessions immediately. JWTs are easier across many servers but harder to revoke. For guests I used random tokens in the link, which act like a password and can be regenerated.”

## 8. Guest page, addresses and link previews

### 8.1 How the server finds the wedding

There are two address styles, and the same code supports both.

| Style | Example | Used when |
| --- | --- | --- |
| Path | `https://yourapp.onrender.com/riya-arjun-27feb/g/sharma-x7k2m9qa` | While building and testing |
| Subdomain | `https://riya-arjun-27feb.makemymarriage.com/g/sharma-x7k2m9qa` | After launch with your own domain |

A single function reads the address (`getSlug(request)`): if the host is `something.BASE_DOMAIN`, the slug is the `something` part. Otherwise the slug is the first part of the path.

Because every family token is unique across the product, the token alone finds the wedding. The slug is only checked afterwards. If a slug is present and does not match the token’s wedding, the guest sees the invalid-link page. Reserved words (`www`, `app`, `api`, `login`, `signup`, `admin`, `help`, `mail`, `p`, `g`) cannot be used as slugs.

### 8.2 What the server returns for each address

| Address | What happens |
| --- | --- |
| `/`, `/app/...` on the main domain | Landing page and the planning app |
| Plain wedding address (no `/g/` part) | The “Invitation only” page, with only the couple’s names |
| `/g/:token` | The guest page |
| `/p/:photoToken` | The photo upload and album page |
| `/api/...` | The API |
| Anything else | The React app’s own “not found” page |

For every non-API address, Express returns the same React `index.html` after editing the head of the page (next part).

### 8.3 Link previews and search engines

When a link is pasted into WhatsApp, WhatsApp reads the page head without running JavaScript. So for guest and photo addresses the server fills in these tags before sending `index.html`:

- The title, for example “You’re invited: Riya and Arjun”, and a short fixed description.
- A preview image for the wedding’s theme, stored with the client files.
- `robots` set to `noindex, nofollow`, and an `X-Robots-Tag` header with the same meaning.

The preview never contains a family name, event details or any other private data. Invalid links get the same generic preview.

### 8.4 One call for the whole guest page

`GET /api/guest/:token` returns everything in one answer, so a slow phone makes a single request. The shape is roughly:

```
{ "wedding": { "brideName", "groomName", "date", "city", "welcomeMessage",
               "story", "tagline", "theme" },
  "family":  { "greeting", "members", "remindersStopped" },
  "events":  [ { "id", "name", "date", "startTime", "venueName", "address",
                 "mapLink", "description", "schedule",
                 "rsvp": { "status", "count" }, "locked": false } ],
  "live":    [ { "title", "youtubeId", "note" } ],
  "photos":  { "enabled": true, "uploadsOpen": true } }
```

The first successful call also saves `firstOpenedAt` on the family. Calls made by the couple’s Preview as guest screen do not.

### 8.5 Keeping the guest page light

| Technique | Effect |
| --- | --- |
| The guest page is its own code chunk, loaded only for guest addresses | Guests never download the planning app code |
| Only the chosen theme’s CSS and fonts are loaded, with text shown immediately while fonts load | Faster first view |
| No form or chart libraries on the guest page | Smaller download |
| Images are lazy-loaded and sized for phones | Less data used |
| Files have hashed names and are cached for a long time | Repeat visits are almost instant |
| Text compression is on | Smaller transfers |

**Target.** First view under 3 seconds on 4G, and under 300 KB of downloaded code, styles and fonts before photos. This is measured in CI with a size check, and by hand with Chrome’s Lighthouse on a throttled phone profile.

### 8.6 States the guest can see

| Situation | API answer | What the guest sees |
| --- | --- | --- |
| Valid token, website Published | 200 | The guest page |
| Valid token, website Draft | 200 with `state: not_live` | “The wedding website is not live yet” |
| Wrong, deleted or regenerated token | 404 `LINK_INVALID` | “This link isn’t valid. Please ask the family for your invitation” |
| Plain wedding address | 200 `state: invitation_only` | “Invitation only” |
| After the wedding date | 200 | Page works, past events marked completed, replies locked |

## 9. Key flows

Each flow lists who does what, in order. “Server” means the Node server.

### 9.1 Sign up and wedding setup

```
Browser                          Server                       MongoDB
  | POST /api/auth/signup  -->     validate, hash password  --> save user
  |                        <--     201 + session cookie
  | POST /api/wedding      -->     validate, make slug      --> (one transaction)
  |   (names, date, city, theme)   check slug is free           save wedding
  |                                                             save owner membership
  |                                                             save General album
  |                        <--     201 wedding
  | GET /api/dashboard     -->     counts                   --> read
```

### 9.2 Add a family and send invitations

```
Couple or organizer             Server                         Email
  | add family + events  -->     create family, make token
  |                              create one invitation per event
  | Send to all          -->     website must be Published
  |                              put one email per family in the queue
  |                              send now, until today’s cap is reached  --> Resend
  |                        <--   “15 sent now, 5 waiting for tomorrow”
  | later: copy link / WhatsApp text for families without email
```

### 9.3 Guest opens the link and replies

```
Guest phone                      Server                       MongoDB
  | open /g/:token         -->   find family by token       --> read family
  |                              read wedding, events, replies, streams
  |                              save firstOpenedAt (first time only)
  |                        <--   200 guest page data
  | tap Yes, count 4       -->   check token, event, count <= members,
  |   PUT .../rsvp               event date not passed      --> update invitation
  |                        <--   200 saved
```

### 9.4 Daily job and reminders

```
GitHub Actions (about 9 AM)      Server
  | POST /api/jobs/daily  -->    check secret
  |                              1. find families due a reminder, add emails to the queue
  |                              2. send queued emails up to the daily cap
  |                              3. photo retention notices and cleanup
  |                              4. other cleanup
  |                        <--   200 with a short summary
```

### 9.5 Organizer invitation

```
Owner                  Server                      Organizer
  | invite name + email --> save invite (hashed token)
  |                         email a join link  ------------> opens link
  |                                                          signs up or logs in
  |                         <-- POST /organizers/accept ----- with the token
  |                         check: token valid, not expired,
  |                         user has no other wedding
  |                         add membership (role organizer)
```

### 9.6 Photo upload (by a guest, or by an owner or organizer)

```
Phone                     Server                       R2                 MongoDB
  | resize + thumbnail on the phone
  | ask for upload links -->  check token or login,
  |   (album, count)          limits, photo cap  
  |                      <--  short-lived upload links
  | upload photo + thumb ---------------------------> incoming/ folder
  | confirm              -->  check size and type  --> HEAD
  |                           copy to photos/        -> copy
  |                           save records, add to count   --------------> insert
  |                      <--  done
```

### 9.7 Digital invitation card

```
Browser                                   Server
  | edit card fields, live preview (browser only)
  | PUT /api/card (settings)       -->    save settings in the wedding
  | Download or Share: the browser draws the image and saves or shares it
  | Optional: attach to emails: the image is uploaded once, and the
  |   server serves it to email readers at /api/public/card/:cardToken.png
```

## 10. Photos

### 10.1 Who can upload and view

| Who | Route | Notes |
| --- | --- | --- |
| Guest with a personal link | `/api/guest/:token/photos...` | The Photos part of their page |
| Anyone with the photo link or QR code | `/api/p/:photoToken/...` | For printing at the venue |
| Owner or organizer | `/api/photos/...` (login) | Can also upload, delete and move photos |

All three call the same photo service, so the rules are written once.

### 10.2 Upload steps

1. **In the phone.** Photos are resized (longest side 2,048 px), converted from HEIC if needed, compressed to roughly 800 KB to 1.5 MB, and a 400 px thumbnail is made. Location data is removed. The library that converts HEIC is loaded only when someone picks a HEIC photo.
2. **Ask for upload links.** The server checks the token or login, the album, whether uploads are open (guests only), the daily limit per device, and the photo cap. It returns short-lived (10 minutes) upload links, one for each file and thumbnail, pointing to the `incoming/` folder.
3. **Upload straight to R2.** The photo bytes never pass through our server. This keeps the server light and avoids request size limits.
4. **Confirm.** The server checks each uploaded file (exists, size within limits, image type) and copies it to `photos/{weddingId}/...` with a new ID. Files that fail are deleted.
5. **Save.** The server saves the photo records and adds to the wedding’s `photoCount` in one atomic step that only succeeds if the cap is not passed, so two people uploading at once cannot go over 1,000.

### 10.3 Rules and limits

| Rule | Value |
| --- | --- |
| Types accepted | JPEG, PNG, WebP, HEIC (converted to JPEG in the phone) |
| Original size before resizing | Up to 15 MB |
| Photos in one batch | 20 |
| Upload limit per device per day | 100 (owners and organizers are exempt) |
| Photos per wedding | 1,000, from the `PHOTO_LIMIT_PER_WEDDING` setting |
| Uploads open or paused | A wedding setting. Pausing blocks guests, not owners and organizers |
| Warning to owners | At 900 photos |
| File names | `photos/{weddingId}/{photoId}.jpg` and `thumbs/{weddingId}/{photoId}.jpg` |

### 10.4 Viewing and downloading

- The album answer contains a short-lived link (one hour) for each thumbnail and each photo. The browser loads images straight from R2.
- Downloading a photo uses its link with a download header. The grid loads thumbnails only, and the full image only when opened.
- Pages that show photos request fresh links when they open, so expired links are never shown.

### 10.5 Retention and deletion

- Photos are kept for 1 year after the wedding date.
- 30 days before that date, the daily job emails the owners once, using a `noticeSentAt` mark so it is never repeated.
- On the date, the job deletes the files from R2 and the records from MongoDB, sets `photosPurgedAt` on the wedding, and the photo pages show “Photos are no longer available”.
- Deleting a wedding removes its photo folders the same way.
- An R2 lifecycle rule, set once in the Cloudflare dashboard, deletes anything left in `incoming/` after 1 day, which clears uploads that were never confirmed.

### 10.6 Safety

- Only the file types above are accepted. Files are served with their image type and `X-Content-Type-Options: nosniff`.
- Photos are served from the R2 address, not from our own address, so an uploaded file can never run as part of our site.
- The R2 bucket is private. Only short-lived links give access. The bucket’s CORS settings allow uploads only from our own site addresses.
- Size and type are checked again on the server in the confirm step, because the browser cannot be trusted.

### 10.7 QR code

The QR code contains the photo link `/p/:photoToken`. It is drawn in the browser with the `qrcode` library. The Photos screen offers a PNG download and a print-friendly page. “Reset photo link” creates a new token, so printed QR codes can be invalidated if the link leaks.

**Cost check.** A full wedding of 1,000 photos is roughly 1 GB, and each photo uses about 4 write-type requests. This fits easily inside R2’s free allowance for several weddings.

> **Interview note.** “Photos go straight from the browser to object storage using presigned URLs, so the server does not handle large files. The server only issues the links and verifies the result. Resizing happens on the client to save bandwidth and server cost.”

## 11. Email

### 11.1 The email queue

Every email, whatever its type, is first saved as a record in `emailQueue`, then sent.

| Field | Purpose |
| --- | --- |
| `status` | `queued`, `sending`, `sent` or `failed` |
| `dedupeKey` | A unique text such as `invite:{familyId}:{version}` or `reminder:{familyId}:{date}`. The database refuses a duplicate, so no one gets the same email twice |
| `scheduledFor` | When it may be sent |
| `attempts`, `error`, `providerId` | Retry count, last error, and the email provider’s ID |

**Sending a batch**

1. Count emails marked `sent` today. Cap minus that number is how many can go.
2. Take that many `queued` emails, oldest first.
3. For each one, change its status from `queued` to `sending` in a single step that only works if it is still `queued`. This stops two runs from sending the same email.
4. Send it through the email provider, one at a time with a short pause.
5. On success, mark `sent`. On a temporary error, put it back to `queued` and add 1 to `attempts` (up to 3). On an invalid address or a refusal, mark `failed` and show the reason.
6. Anything still queued waits for the next daily run, and the couple is told.

The daily cap comes from the `EMAIL_DAILY_CAP` setting (100 on the free plan). It is counted per UTC day by default. Check how Resend resets its own daily quota, and adjust if needed.

### 11.2 Provider wrapper

All sending goes through one small function `sendEmail({ to, subject, html, text, replyTo })` in `lib/email`. Only this file knows about Resend. Replacing the provider, or adding WhatsApp and SMS later, means changing this one place.

**Before launch with a domain.** To send to real guests you normally have to verify your own domain with the provider by adding DNS records, and the free test sender is typically limited to your own address. Check Resend’s current documentation when you reach this step.

### 11.3 Emails the system sends

| Email | When | Notes |
| --- | --- | --- |
| Verify email | Sign up | Link valid 24 hours |
| Reset password | Forgot password | Link valid 60 minutes, single use |
| Organizer invitation | Owner invites | Link valid 7 days |
| Guest invitation | Send invitation | Themed header, greeting, the family’s events, big button to the personal link, card image if enabled |
| RSVP reminder | Automatic or manual | Lists only pending events, includes a Stop reminders link |
| Photo deletion notice | 30 days before deletion | To owners |

**Format.** Simple HTML with inline styles that works in phone mail apps, plus a plain-text version. Guest emails are sent as “Riya and Arjun” with the couple’s reply-to address. Links use the wedding address (subdomain or path) from the settings.

### 11.4 When an automatic reminder is queued

A family gets a reminder only if all of these are true:

- Automatic reminders are on, and the website is Published.
- The family has an email address and was sent an invitation.
- At least one invited event is still Pending, and the family has not stopped reminders.
- The number of reminders sent so far is below the maximum (default 3).
- It has been long enough: the first reminder after 7 days from the invitation, then every 7 days from the last one.
- The earliest invited event that is still pending is more than 3 days away.

### 11.5 Bounces and complaints

The provider reports bounced and complained emails to `POST /api/webhooks/resend`, which checks the provider’s signature. A bounce marks the family’s invitation as Failed and shows the couple the reason, and a complaint stops reminders for that family.

## 12. Scheduled jobs

### 12.1 The jobs

| Job | Runs | What it does |
| --- | --- | --- |
| Daily | Every day at about 9 AM India time | Queue reminders, send queued emails, photo retention notices and cleanup, delete weddings that were requested for deletion, mark expired organizer invites |
| Weekly backup | Every Sunday | Copies the database to a private R2 bucket (see section 18) |
| Tests | On every code change | Not a job, but also run by GitHub Actions |

### 12.2 How the daily job is triggered

GitHub Actions has a timer. It calls the server with a secret. This also wakes the server if it was asleep on the free plan.

```
on:
  schedule:
    - cron: '30 3 * * *'      # 03:30 UTC is 09:00 in India
jobs:
  daily:
    runs-on: ubuntu-latest
    steps:
      - run: >
          curl --fail --retry 3 --retry-delay 30 --max-time 120 -X POST
          -H "x-job-secret: ${{ secrets.JOB_SECRET }}"
          "${{ vars.APP_URL }}/api/jobs/daily"
```

- GitHub may start scheduled runs some minutes late, and may pause schedules on a repository with no activity for a long time. Check the Actions tab now and then. The jobs are safe to run late.
- The retries allow a sleeping free server about a minute to wake up.

### 12.3 Safe to repeat

- Every step can run twice without harm: emails use `dedupeKey`, retention steps check marks like `noticeSentAt`, and deletions skip things already gone.
- Each run writes a record in `jobRuns` with a unique `name + runDate`. A second call on the same day does nothing unless the first one failed or is more than an hour old.
- The endpoint accepts only the secret header, which is a long random value kept in the server settings and in GitHub secrets.
- If a run fails, GitHub emails you because the action fails, and the error also goes to Sentry.

### 12.4 After the server is always-on

When you move to a paid always-on server, you may move the schedule inside the server (a scheduler library) and keep the same job functions. Nothing else changes, because the work lives in `jobs/daily.ts`, not in the trigger.

> **Interview note.** “The jobs are idempotent: they are safe to run twice, because each email has a unique key and each step checks whether it has already been done. That is why I can trigger them with a simple scheduled HTTP call.”

## 13. Frontend design

### 13.1 Routes

| Address | Page | Who |
| --- | --- | --- |
| `/` | Landing page | Everyone |
| `/app/login`, `/app/signup`, `/app/forgot`, `/app/reset/:token` | Account pages | Public |
| `/app/invite/:token` | Accept organizer invitation | Public, then login |
| `/app/setup` | First-time wedding setup | Logged in, no wedding |
| `/app` | Dashboard | Member |
| `/app/events`, `/app/events/:id` | Events and event detail | Member |
| `/app/guests`, `/app/guests/:id`, `/app/guests/grid` | Guest list, family, invitation grid | Member |
| `/app/invitations` | Send invitations and reminders, history, settings | Member |
| `/app/card` | Digital invitation card builder | Member |
| `/app/tasks`, `/app/expenses`, `/app/vendors` | Tasks, expenses, vendors | Member |
| `/app/live`, `/app/photos` | Live stream and photos | Member |
| `/app/organizers` | Organizers | Member (owner can change) |
| `/app/settings`, `/app/account` | Settings and account | Member |
| `/g/:token` (and `/:slug/g/:token` in path mode) | Guest page | Guest |
| `/p/:photoToken` | Photo page | Anyone with the link |
| Wedding address without `/g/` | Invitation only | Everyone |

The planning app and the guest pages are separate code chunks. Each planning page is also loaded only when opened.

### 13.2 How the screens are built

| Topic | Approach |
| --- | --- |
| Server data | TanStack Query. A query key per module (for example `['guests', filters]`). Default fresh time is 30 seconds. The dashboard, guest list and event detail also refresh every 30 seconds and when the tab is focused |
| Changes | Mutations that clear the related query keys. Task status changes are shown at once and rolled back on error. RSVP changes are not shown until the server confirms |
| Forms | React Hook Form with the shared Zod schema. Errors show next to fields in plain words |
| API calls | One `apiFetch` function. It sends and reads JSON, turns error answers into one `ApiError` type with `code` and `message`, and sends the user to login on a 401 |
| Local screen state | Plain `useState`. No global state library |
| Errors | A top-level error boundary, a toast for failed actions, retry buttons in lists |
| Saving state | Buttons show saving, then a short saved message. Form text is kept if saving fails |

### 13.3 Responsive layout

The breakpoints come from the PRD and are set in the Tailwind settings: phone up to 599 px, tablet from 600 px, desktop from 1024 px.

| Element | Phone | Tablet | Desktop |
| --- | --- | --- | --- |
| Navigation | Bottom bar: Home, Events, Guests, Tasks, More | Collapsible side menu | Fixed side menu |
| Lists | Cards | Cards or compact table | Table with sortable columns |
| Add and edit | Full-screen sheet | Side sheet | Side panel |
| Filters | A button that opens a sheet | Inline | Inline |
| Invitation grid | Scrolls sideways inside its box, family name stays visible | Same | Full grid |

One `ResponsiveList` component decides between table and cards, so each module does not repeat that logic. Touch targets are at least 44 px, and the guest page buttons are at least 48 px.

### 13.4 Themes

- Each theme is a set of CSS variables (colours, fonts, borders, background pattern) under `[data-theme="traditional"]`, `[data-theme="celebration"]` and `[data-theme="royal"]`.
- Tailwind colours read those variables, so components never mention a specific colour.
- The guest page sets `data-theme` from the wedding’s theme and loads only that theme’s fonts.
- The planning app uses one neutral theme. Only the theme picker and the preview show the others.
- The digital card and the invitation email use the same colours and fonts as the theme.

### 13.5 Text and Hindi readiness

Every visible string is a translation key, for example `t('guests.addFamily')`, kept in `locales/en/`. Dates and money use the browser’s Indian formatting (`en-IN`), which gives groupings such as ₹4,20,000. Adding Hindi later means adding `locales/hi/` and a language switch. Names and card text typed in Hindi already work, because the fonts include Devanagari.

### 13.6 Digital card builder

- The card is an HTML block at 1080 by 1350 px, shown scaled down in the preview with a CSS transform.
- **Download** and **Share** wait for the fonts to be ready, then draw the block to an image with `html-to-image`, and either save it or open the phone’s share sheet with the image attached.
- If the browser cannot share files, the app falls back to download.
- Long text shrinks to fit, and a warning shows if it still does not.

### 13.7 Accessibility and quality

- Real HTML elements for buttons, links, headings, tables and form fields, with a label for every field.
- Visible focus outlines, support for keyboard use, and live messages (`aria-live`) for saving and errors.
- No meaning by colour alone: statuses always have text.
- Text sizes and contrast checked for every theme. Automated checks with axe run in the browser tests.

## 14. Security

### 14.1 Controls

| Area | Control |
| --- | --- |
| Passwords | bcrypt with cost 12. Never logged. Reset tokens and invite tokens stored as hashes |
| Sessions | `httpOnly`, `secure`, `sameSite=lax` cookie. Session version for “log out of all devices” |
| Input | Every body, query and parameter is checked by a Zod schema. Unknown fields are removed. Only plain text values are accepted where text is expected, which also blocks MongoDB operator tricks such as `{ "$ne": null }` |
| Output | React escapes text by default. We never insert raw HTML from users. Emails escape every value they include |
| Cross-site | No CORS. `sameSite=lax` cookies and an Origin check on changing requests |
| Headers | `helmet` with a content security policy that allows our own files, YouTube’s privacy-enhanced embed for the player, our photo storage address for images and uploads, and the theme fonts. Everything else is blocked |
| Access control | Server-side role checks and wedding isolation (section 7), tested on every route |
| Secrets | Only in environment variables on the host and in GitHub secrets. A `.env.example` lists names only. `.env` is in `.gitignore`. The server stops at startup if a required setting is missing |
| Dependencies | `npm audit` and Dependabot alerts on GitHub. Lock file committed. Few, well-known packages |
| Uploads | Type and size checks, a private bucket, short-lived links, files served from another address (section 10.6) |
| Logs | Structured logs with request ID. Passwords, cookies, tokens, emails and phone numbers are redacted |
| Database access | A separate database user for the app with only the rights it needs, a strong password, and TLS |

### 14.2 Rate limits

Limits are per caller and are kept in server memory, which is enough for one server.

| Route | Limit |
| --- | --- |
| Login | 5 attempts per 15 minutes for each IP and email |
| Sign up | 10 per hour for each IP |
| Forgot password | 3 per hour for each email, 10 per hour for each IP |
| Guest page read | 60 per minute for each IP |
| RSVP save | 30 per minute for each token |
| Photo upload links | 30 per hour for each token or device |
| Organizer invites | 20 per day for each wedding |
| Bulk email actions | 10 per hour for each wedding |
| Everything else in the API | 300 per minute for each user or IP |

When a limit is reached, the server answers 429 with a plain message and a wait time. The guest page shows a friendly “please try again in a minute”.

> **Interview note.** “Security is layered: hashed passwords, httpOnly cookies, validation on every input, server-side permission checks, rate limits on sensitive routes, secrets only in environment variables, and a private bucket with short-lived upload links.”

## 15. Privacy basics

A fuller privacy policy and consent flow are planned for a later version, as the PRD says. For Version 1 the design already limits what is stored and who can see it.

| Data | Where | Who can see it | How long |
| --- | --- | --- | --- |
| Account (name, email, password hash) | MongoDB | The user. Owners and organizers see each other’s names | Until the account is deleted |
| Guest names, phone, email, private note | MongoDB | Owners and organizers. Guests see only their own greeting | Until the wedding is deleted |
| RSVP replies | MongoDB | Owners and organizers, and the family itself | Until the wedding is deleted |
| Budget, expenses, vendors, tasks | MongoDB | Owners and organizers only | Until the wedding is deleted |
| Photos | R2 | Anyone with a family link, the photo link or a login for that wedding | 1 year after the wedding date |
| Emails sent | MongoDB (the queue and history) | Owners and organizers | Until the wedding is deleted |
| Logs | Host logs and Sentry | The developer | Short, with personal data redacted |

**Deleting a wedding.** An owner confirms by typing the wedding name. The wedding is marked for deletion, its guest page stops working at once, and the daily job removes its records and photo folders. All data is gone within 7 days. Organizers lose access immediately.

**Before real users arrive.** Review India’s data protection rules, write a privacy policy and terms, and decide where consent is shown, because guest phone numbers and photos are personal data.

## 16. Performance and limits

### 16.1 Expected load

Weddings are small. Even a busy hour is far below what the free services handle.

| Moment | Rough load |
| --- | --- |
| Invitations go out (1,000 families open links in an hour) | About 0.3 requests per second |
| Wedding day (300 guests upload 5 photos each in an hour) | About 5,000 requests per hour, under 2 per second |
| A guest page view | 1 API call, about 4 database reads |
| Free database allowance | 100 operations per second, so about 25 guest page views per second |

### 16.2 What keeps it fast

- Indexes on every filter and sort (section 6.4).
- The guest page is built from one API call, and the server reads family, wedding and events in parallel.
- Lists are paged (50 at a time). Dashboard numbers come from one grouped query on `invitations`.
- File names with hashes are cached for a long time. API answers are not cached because they are private.
- Text compression is on. Images come from R2, not from our server.
- The photo link and image links are created in memory, with no extra database work.

### 16.3 What would break first, and the fix

| Limit | When it is reached | Fix |
| --- | --- | --- |
| Email cap of 100 a day | “Send to all” for more than 100 families | The queue continues the next day. Upgrade the email plan at launch |
| Free server sleeping | First visit after 15 quiet minutes takes about a minute | Fine while building. Move to the paid always-on plan before real guests |
| Free database storage 0.5 GB | Around 50 very large weddings | Move to a paid cluster |
| Free database 100 operations per second | Many weddings busy at the same moment | Paid cluster, and cache wedding data in memory for a few seconds |
| R2 free 10 GB | About 10 full weddings of photos | Lower the photo cap, delete early, or pay a small amount |
| One server | Thousands of weddings | Add servers, with a shared rate-limit store (section 23) |

## 17. Hosting and deployment

### 17.1 Services

| Service | Used for | Plan now | At launch |
| --- | --- | --- | --- |
| Render | The Node server (API and app) | Free | Paid always-on plan, about $7 a month at the time of writing. Check Render’s pricing |
| MongoDB Atlas | Database | Free cluster, Mumbai if offered | Paid cluster when storage or speed requires it |
| Cloudflare R2 | Photos, card image, backups | Free allowance (10 GB, free downloads) | Small charge beyond the allowance |
| Resend | Email | Free, 100 emails a day | Paid plan when volume needs it, plus a verified domain |
| GitHub | Code, tests, daily job, backup | Free | Free |
| Sentry and an uptime monitor | Errors and availability | Free plans | Free |
| Domain and Cloudflare DNS | `makemymarriage.com` and wildcard subdomains | Not yet | Domain bought at launch (a yearly price), DNS free |

### 17.2 Environments

| Environment | Where | Database | Notes |
| --- | --- | --- | --- |
| Local | Your laptop, `npm run dev` | `mmm_dev` in the Atlas cluster, or an in-memory database for tests | `.env` file, never committed |
| Production | Render | `mmm_prod` in the same cluster, with its own database user | Settings in Render’s environment page |

A staging environment is not used in Version 1. Add one when you have real users.

### 17.3 Settings (environment variables)

| Name | Purpose |
| --- | --- |
| `NODE_ENV`, `PORT` | Mode and port |
| `MONGODB_URI` | Database connection |
| `SESSION_SECRET` | Signs session cookies |
| `BASE_URL`, `BASE_DOMAIN` | Site address, and the domain used for subdomains (empty in path mode) |
| `JOB_SECRET` | Protects `/api/jobs/...` |
| `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_DAILY_CAP`, `RESEND_WEBHOOK_SECRET` | Email |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_ORIGIN` | Photo storage |
| `PHOTO_LIMIT_PER_WEDDING`, `PHOTO_DAILY_LIMIT_PER_DEVICE` | Photo limits |
| `SENTRY_DSN` | Error tracking |

The server reads these once at startup and checks them with Zod. A missing or wrong value stops the server with a clear message.

### 17.4 Build and start

| Step | Command |
| --- | --- |
| Build | `npm ci && npm run build` |
| Start | `node server/dist/server.js` |
| Health check path | `/health` |

The build creates the client files and compiles the server. The server serves the client files, so there is only one service.

### 17.5 Code to live: the pipeline

1. You push a change to a branch and open a pull request on GitHub.
2. GitHub Actions installs, runs lint, type check, unit and API tests, builds, and checks the size of the guest page code. A failure blocks the merge.
3. After merge to `main`, Render builds and deploys. Render can be set to wait until the checks pass.
4. Render calls `/health`. If it fails, the old version keeps running.
5. Browser tests (Playwright) run on `main` and before launch.

### 17.6 Domain plan

| Phase | Addresses | What to do |
| --- | --- | --- |
| 1. Building | `https://yourapp.onrender.com/riya-arjun-27feb/g/token` | Path mode, `BASE_DOMAIN` empty |
| 2. Launch | `https://riya-arjun-27feb.makemymarriage.com/g/token` | Buy the domain, set `BASE_DOMAIN`, add the wildcard in Render and the DNS records |

Render supports wildcard domains. You add the root domain and `*.makemymarriage.com` to the service, then create the DNS records Render shows (a `*` record pointing to the service address, plus two verification records), and Render issues and renews HTTPS certificates itself. Notes for launch day:

- If you use Cloudflare DNS, follow Render’s instructions about proxying (the grey cloud) for the root domain when a wildcard is added.
- If your domain has CAA records, add the matching wildcard certificate entries, or certificates fail quietly.
- Render’s free workspace allows only a small number of custom domains (reported as 2), which is enough for the root and the wildcard. Check this on launch day.
- The server code does not change between phases. Only `BASE_DOMAIN` and DNS do.

### 17.7 Cost summary

|  | Now (learning) | At launch |
| --- | --- | --- |
| Hosting | ₹0 | About $7 a month |
| Database | ₹0 | ₹0 until it outgrows the free cluster |
| Photos | ₹0 | ₹0 for a few weddings |
| Email | ₹0 | ₹0 up to 100 a day, then a paid plan |
| Domain | None | Yearly fee |
| Total | ₹0 | Roughly the server plan plus the domain |

## 18. Backups and recovery

| Layer | Backup | How often | Kept |
| --- | --- | --- | --- |
| Database | Atlas snapshots included in the free plan | Daily | A small number of recent snapshots |
| Database | Our own dump, saved to a private R2 bucket by a GitHub Actions job | Weekly | Last 8 |
| Photos | None. They are deleted after 1 year anyway and are copies from guests’ own phones |  |  |
| Code | GitHub | Every push | Full history |

**The weekly dump.** A scheduled GitHub Actions job installs the MongoDB tools, runs `mongodump` against the production database, compresses it, uploads it to the backup bucket, and deletes older ones beyond 8. Because GitHub’s runners and Render’s free servers have changing addresses, the Atlas network list has to allow all addresses. This is safe only with a strong database password, a database user with limited rights, and TLS, all of which are required here. When you move to a paid server with a fixed address, restrict the list.

**Restoring.** Create a new database, run `mongorestore` with the latest dump, check record counts for a few collections, then change `MONGODB_URI` to the new database. Practise this once before launch. Expect to lose up to one day of data in the worst case.

## 19. Testing

| Level | Tool | What is covered |
| --- | --- | --- |
| Unit | Vitest | The rules: RSVP count limits, reminder eligibility, token creation, slug creation, permission helpers, photo cap, date locks |
| API | Vitest, Supertest and an in-memory MongoDB | Every endpoint’s main answers and errors, plus the generated permission test (section 7.2) and the two-wedding isolation test (section 7.3) |
| Browser | Playwright with axe | Sign up, set up a wedding, add a family, guest replies, the dashboard shows it. The guest page at a 360 px phone size. Accessibility checks on key pages |
| Size | A CI check | The guest page code stays under the budget |
| Manual | A real phone | Share and QR flows, slow-network view, HEIC photos |

**Rules.** Anything with a business rule gets a unit test before it is called done. A bug fix starts with a test that fails. Tests never use the production database. Because AI will help write much of the code, the tests are your proof that the rules work, so read them and run them.

## 20. Monitoring and logging

| What | How |
| --- | --- |
| Logs | Structured JSON from pino, to the host’s log page, with request ID, route, status and time |
| Errors | Sentry for server and browser errors, with personal data removed |
| Availability | A free uptime monitor calling `/health`, which also checks the database |
| Jobs | A `jobRuns` record for each run, and GitHub emails you when the daily call fails |
| Numbers to watch | Queued emails, failed emails, photos per wedding, database storage, job failures, slow requests |
| Alerts | Email from Sentry and the uptime monitor |

On the free server the uptime monitor may keep it awake, but that is not a dependable way to avoid sleeping, so do not rely on it for guests. Use the paid plan.

## 21. Risks and open items

### 21.1 Risks

| Risk | Effect | Reduction |
| --- | --- | --- |
| Free server sleeps | Slow first visit | Paid plan before real guests. The daily call wakes it for jobs |
| Email cap of 100 a day | Invitations spread over days | Queue and clear messages to the couple, copy-WhatsApp fallback |
| Free database limits | Slowdowns or full storage | Small records, indexes, a watch on the numbers, upgrade when needed |
| Daily job does not run | No reminders or retention | Run-late-safe jobs, GitHub failure emails, a manual run endpoint with the secret |
| Guests forward links | Others see events or photos | Regenerate the link, pause uploads, reset the photo link |
| Code you do not fully understand (AI-written) | Bugs and interview trouble | Read each module, write tests for the rules, use the interview notes, explain each flow in your own words |
| One person building everything | Slow progress | Small, finished modules, with the P1 and P2 items dropped first |
| Wildcard domain and certificates | Launch delay | Learn the steps on a test domain first, and keep path mode working |
| Database open to all addresses | Higher attack risk | Strong password, limited user, TLS, and a fixed address when paid |

### 21.2 Open items to confirm while building

1. Confirm Mumbai is offered when you create the free cluster. Use Singapore if not.
2. Check the Render region closest to India when you create the service.
3. Check how Resend resets its daily quota and adjust the cap logic if needed.
4. Check how to verify a sending domain with Resend, and what the free test sender allows.
5. Check that R2’s CORS settings accept a wildcard subdomain pattern for uploads.
6. Use the current Node LTS version when you start.
7. Decide the final bucket names and the photo domain.

## 22. Interview notes

Short answers to practise. Each one is based on something in this project.

| Question | A short answer |
| --- | --- |
| Why a monolith? | One person runs it, deployment is simple, and modules inside keep the code clean. It can be split later |
| What is middleware in Express? | A function that runs between the request and the route handler. I used it for security headers, rate limits, login checks, role checks, validation and error handling |
| How is your API designed? | REST with plural resource names, correct methods and status codes, one error format, paging on lists |
| Sessions or JWT? | Sessions in MongoDB with an httpOnly cookie, so I can end them at once. JWT is stateless but harder to revoke |
| How do you store passwords? | Hashed with bcrypt (cost 12). Never stored or logged in plain text |
| How do you stop one customer seeing another’s data? | The wedding ID comes from the login, every query includes it, other weddings answer 404, and a test checks it on every route |
| Why MongoDB, and embed or reference? | The data is document-shaped. I embedded the schedule inside the event, and kept invitations in their own collection because I count and filter them |
| What is an index? | A structure that lets the database find records without scanning everything. I added them on filters, sorts and the guest token |
| How do you validate input? | Zod schemas shared by client and server, checked in middleware, with unknown fields removed |
| CORS and CSRF? | One origin so no CORS. `sameSite=lax` cookies and an Origin check handle CSRF |
| Why rate limit? | To slow password guessing, token guessing and abuse. Limits are per route and caller |
| How do uploads work? | The phone resizes the photo, asks the server for a short-lived link, uploads straight to object storage, then the server verifies and records it |
| What is idempotency? | Doing something twice has the same effect as once. My daily jobs and emails use unique keys and checks so reruns are safe |
| How do you handle config and secrets? | Environment variables, checked at startup, never in the repository |
| How do you test the backend? | Unit tests for rules, API tests with Supertest and an in-memory database, and a few browser tests of key flows |
| How would you scale it? | Add servers behind a load balancer. Sessions are already in the database. Move rate limits to a shared store and keep the jobs idempotent |
| How did you use AI while building? | I used it to draft code, then read and ran it, wrote tests for the rules, and I can explain each module and flow |

**Glossary**

| Term | Meaning |
| --- | --- |
| API | The set of addresses the browser calls to read and change data |
| Endpoint | One address and method in the API |
| REST | A style of API using resources, methods and status codes |
| Middleware | A step that runs on a request before the final handler |
| Session | Server-side record of a logged-in user, found by a cookie |
| Token | A random text that acts like a key, such as a guest link |
| Hash | A one-way scramble of a password or token that cannot be reversed |
| Index | A lookup structure that makes queries fast |
| ODM | A library that maps database records to code objects (Mongoose) |
| Presigned URL | A temporary link that allows one upload or download |
| Idempotent | Safe to run more than once |
| Queue | A list of work waiting to be done (emails) |
| Rate limit | A cap on how often a caller may use a route |
| Monolith | One application deployed as one unit |
| Tenant | One customer’s separate set of data (here, one wedding) |

## 23. Future growth

| Later feature | How it fits this design |
| --- | --- |
| Hindi | Add `locales/hi/` and a language switch. Email templates and the card get a language option. Fonts already support Devanagari |
| Vendor discovery | A new `vendorDirectory` module with its own collection and a platform admin role (a new role outside weddings). The couple’s own vendor list stays separate. Add search indexes when the list grows |
| WhatsApp and SMS | Turn `sendEmail` into `sendMessage({ channel })`, add the channel to the queue record, and add a provider for each channel. The daily cap becomes a cap for each channel |
| Import guests | Read a CSV in the browser, validate with the shared schema, and send in batches to a bulk endpoint |
| Login with Google | Add an OAuth route for sign-in and a providers field on the user. Sessions stay the same |
| Finer permissions | Replace the role with a list of permissions, and change the one helper `can(ctx, action)` that routes already call |
| More themes and cards | Add a CSS variable set and a card design. Page content does not change |
| More servers | Move rate limits to a shared store (for example Redis). Sessions are already in the database, jobs are repeat-safe, and photos are in object storage |
| Moving hosts | Nothing is tied to Render. Use a Dockerfile if the new host needs one, and move the settings and DNS |

### 23.1 Where AI features would go

Because your goal includes AI, the design leaves a clear place for it: a `modules/ai` folder and a small `lib/ai` wrapper around the AI provider, in the same style as the email wrapper.

| Idea | How it would work |
| --- | --- |
| Draft invitation and reminder messages | The couple gives a tone and language, the server asks the AI for a draft, and the couple edits it before use |
| Suggest tasks | From the events and dates, the AI suggests tasks that the couple accepts one by one |
| Summaries and questions | “Who has not replied for Haldi?” is answered by the AI calling our existing read-only services with the user’s own permissions |
| Translate card text | A draft translation the couple reviews |

**Guardrails.** Keys stay on the server. Each wedding has a usage limit. The AI sees the least personal data needed. A person reviews anything before it is sent or saved. The AI never writes to the database directly. It can only call the same services the app already uses, and those services enforce permissions.
