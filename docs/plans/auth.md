# Plan: Authentication (sign up, log in, log out, who am I, login guard)

> **Status: approved on 30 November 2026.** Questions 15 to 17 answered yes, as recommended.
> Built in two stages: **Stage A** is the backend (steps 1 to 16 with the shared and server tests). **Stage B** is the client
> (steps 17 to 28 with the client tests) and starts only after the owner says "go". Tests stay limited to the ones listed in section 8.
> **Stage A is built** (30 November 2026). Its decisions are in `docs/decisions.md`, "Authentication, stage A".

*Draft 2 · 30 November 2026 · Sources: PRD 7.1, Architecture 5, 7, 14, Database 4.1 and 4.2, API 2, 3, 5 and 15, and the 15 Stitch frames
in the Make My Marriage project: "Make My Marriage - Log in", "Log in - wrong password / field errors / too many attempts / loading /
session ended / server error", and "Sign up - empty / filled / field errors / weak password / email already used / too many attempts /
loading / server error".*

**Change from draft 1:** draft 1 said the Sign up screen did not exist in Stitch. It now exists, with all its error states,
---

## 1. Goal and what is out of scope

**Goal.** A person can create an account, log in, stay logged in for 30 days on that device, and log out.
The planning app (`/app/...`) is only for logged-in people. The server can always tell who is calling
(`GET /api/auth/me`). The design leaves room for the wedding feature to plug in later without changes
to the auth code.

**In scope**
- `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- The `users` collection and the `sessions` collection (sessions are stored in MongoDB)
- A 30-day session cookie `mmm.sid`, with a new session ID on every login and sign up
- Login rate limit: 5 failed tries per 15 minutes for each IP and email together. Sign up limit: 10 per hour for each IP
- `helmet` security headers and the origin check on every changing request
- One Log in / Sign up screen with a switch, based on the Stitch design
- A login guard for `/app/...`, plus "already logged in" and "has a wedding" redirects

**Out of scope (they wait for the email feature or later)**
- Email verification, resend verification, forgot and reset password, the account page,
  change password, log out of all devices, delete account. `PATCH /api/auth/me` is also left out.
- **"Forgot password?"** shows a small "Coming soon" note under the field. It does not go to another page.
- The verification email that API section 5 says sign up sends. Logged in `decisions.md`.
- The general limit of 300 requests per minute, response compression, Sentry, and Playwright browser tests.
- The wedding feature. `GET /api/auth/me` never returns a `wedding` yet, so "has a wedding" is always false.

---

## 2. Screens, routes and the login guard

### 2.1 The Log in / Sign up screen

One component, `AuthPage`, is used for two addresses, `/app/login` and `/app/signup`. The switch at the top
changes the address, so links from the landing page (`LOGIN_PATH`, `SIGNUP_PATH`) keep working, and the
browser Back button behaves as people expect.

**The shared frame (desktop, 1024 px and wider).** Both modes use the same frame, so the page does not jump when the switch is
pressed (question 15). It follows the Log in frames, which are all the same as each other:
- Left panel, 45% wide: dark gradient (ink to burgundy), the "MM" logo with "Make My Marriage", the heading
  "Every ceremony. / Every guest. / One place." (the last line in light teal), the line
  "Plan every event and collect every reply, in one calm place.", a white card that changes with the mode (below),
  and "Private by design. Guests need no account." at the bottom. The panel is decoration, so screen readers skip it (`aria-hidden`).
- Right panel, 55% wide: "Back to home" (to `/`) at the top right, then a 400 px column with the full-width
  **Log in | Sign up** switch, the heading, the subtitle, the form, and the link to the other mode. Privacy policy and Terms at the bottom.
- Inputs are 48 px tall with a light border, an icon on the left, and a burgundy border when focused (as in the Log in frames).
- Icons come from `lucide-react`, as on the landing page: Mail, Lock, User, Eye, EyeOff, ArrowLeft, ArrowRight, CircleAlert,
  Clock, Check, CircleCheck, CircleX, Circle, ShieldCheck. No Google fonts or icon fonts.
- Design colours that are not tokens are mapped to existing tokens, as was done for the landing page (for example the gradient middle
  `#291624` becomes `hero-mid`, the light teal `#BFE3DE` is `teal-soft`, the red `#D92D20` is `error`). The error banner's pale red
  background (`#FDECEA`) and dark red text (`#B42318`) are not tokens; they become two new tokens, `error-soft` and `error-dark`.

**Log in mode** (frames "Make My Marriage - Log in" and the six Log in state frames)
- Left card: "Replies", a ring at 43%, "61 of 142 families replied", "81 families still to reply", then "SF · Sharma Family said Yes to Haldi · 2 hours ago".
- Heading "Welcome back". Subtitle "Enter your details to open your wedding."
- Fields: **Email** (placeholder `you@example.com`) and **Password** (placeholder dots, show/hide eye), with **Forgot password?** on the right of the
  password label. It shows a small "Coming soon" note; it does not leave the page.
- Button **Log in**. Below it: "New here? **Create an account**".

**Sign up mode** (the eight Sign up frames)
- Left card: "Get started in three steps" with a "STEP 1 OF 3" badge, then three rows: a teal tick and **Create your account**
  ("Takes under a minute"), then **Set up your wedding** ("Names, date and events") and **Invite every family**
  ("One personal link for every family") as upcoming steps.
- Heading "Create your account". Subtitle "It takes less than a minute."
- Fields: **Your name** (person icon, placeholder "Riya Sharma"), **Email**, **Password** (show/hide eye).
- Under the password: a **4-part strength bar** and a checklist: "8 or more characters", "A letter", "A number" (PRD AUTH-3 "strength hint").
  Before anything is typed, one grey hint line shows: "At least 8 characters, with a letter and a number". How the bar fills is question 17.
- Button **Create account** with an arrow. Below it: "Already have an account? **Log in**".
- Footer line, left of Privacy policy and Terms: lock icon and "Your guest list and photos stay private."

**States, from the frames**

| State | Log in | Sign up |
| --- | --- | --- |
| Field errors (checked in the browser before sending) | Red border and a red line under the field: "Enter a valid email address", "Enter your password" | "Enter your name", "Enter a valid email address", "Create a password" |
| Weak password | — | Red line under the field "Use at least 8 characters, with a letter and a number.", the bar's first part red, and in the checklist a red cross on each rule not met and an empty circle on the others. Rules that are met get a teal tick |
| Wrong email or password (`INVALID_CREDENTIALS`) | Red banner at the top of the form: "That email or password is not right. Please try again." Both values stay. Which field gets a red border is question 16 | — |
| Email already used (`EMAIL_EXISTS`) | — | Red border on Email and under it: "An account with this email already exists. **Log in instead**" (goes to Log in with the email filled in) |
| Too many attempts (`RATE_LIMITED`) | Red banner "Too many attempts. Please try again in 15 minutes." The **Log in** button is greyed and disabled, and a live line under it counts down: "You can try again in 14:32". The minutes and the countdown come from `Retry-After`. When it reaches zero the button works again | Red banner "Too many sign-up attempts. Please try again in an hour." (or "in N minutes" when less than an hour is left), and the **Create account** button is greyed and disabled until then |
| Sending (loading) | Fields greyed and disabled, button shows a spinner and "Logging in..." | Fields greyed and disabled, button shows a spinner and "Creating your account..." |
| Session ended | Grey (not red) banner with a clock icon: "Your session has ended. Please log in again." Shown only when someone who **was** logged in is sent here because the server said `NOT_LOGGED_IN` (section 2.3). A normal visit to Log in does not show it | — |
| Server error or no connection (`SERVER_ERROR`) | Red banner "Something went wrong on our side. Please try again." Typed values stay | Same banner and the same rule |

All banners use `role="alert"` so screen readers read them. The session-ended banner uses `role="status"`, because it is information, not an error.
A banner goes away when the person edits a field or sends the form again.

**Phone and tablet (below 1024 px; the frames are desktop only, answer 2).** The left panel is hidden. A small "MM Make My Marriage" row
sits at the top with "Back to home". The form is full width with side padding. The text in inputs is 16 px on phones (the frames use 14 px)
so iPhones do not zoom in (PRD section 4). Buttons and inputs stay 48 px tall.

**Form behaviour**
- Correct keyboards and autofill: `type="email"`, `autocomplete="email"`, `current-password` on Log in, `name` and `new-password` on Sign up.
- React Hook Form with the shared Zod schema checks fields when the form is sent, then again as the person fixes them.
- While sending, the button is disabled (no double submit) and the fields are read-only.
- Typed values are never cleared by an error (this follows the frames, which keep the password after a wrong login).
- Switching between Log in and Sign up keeps the email that was typed.

### 2.2 Routes

| Address | Who can open it | What happens |
| --- | --- | --- |
| `/` | Everyone | Landing page (unchanged) |
| `/app/login`, `/app/signup` | Logged out | If already logged in: go to `/app` (has a wedding) or `/app/setup` (no wedding) |
| `/app/setup` | Logged in | Placeholder. If the user already has a wedding: go to `/app` |
| `/app` and every other `/app/...` member page | Logged in **and** has a wedding | Logged out: go to `/app/login?next=<this address>`. No wedding: go to `/app/setup` (question 8) |
| `/app/forgot`, `/app/reset/:token`, `/app/verify-email/:token`, `/app/invite/:token` | Everyone | Stay placeholders, no guard |
| Guest and photo pages (`/g/...`, `/p/...`, `/:slug...`) | Everyone | Unchanged, never call `/api/auth/me` |

**After sign up:** always go to `/app/setup`.
**After log in:** go to `next` if it is a safe address, otherwise `/app`. Then the guard sends a user with no wedding
to `/app/setup`. So today every login ends on `/app/setup`, and when the wedding feature exists it ends on the dashboard.
**Safe `next`:** it must start with `/app/` (or be `/app`), and must not start with `//` or contain `\`. Anything else is ignored,
so the link cannot send people to another website.

### 2.3 How the guard works

- The app asks `GET /api/auth/me` once (TanStack Query key `['me']`). A `401` means "logged out" (the hook returns `null`, it is not an error).
- Three small route wrappers:
  - `RequireAuth`: while loading, a centered spinner. Logged out: go to login with `next`.
  - `RequireWedding` (inside `RequireAuth`): no `me.wedding`: go to `/app/setup`.
  - `RedirectIfLoggedIn` (around Log in and Sign up): logged in: go to `/app` or `/app/setup`.
- **A 401 while using the app** (for example the session expired, or was deleted in Atlas): the query client watches every failed call.
  When the code is `NOT_LOGGED_IN`, it sets `['me']` to `null`. `RequireAuth` then sends the user to login with `next`
  set to the page they were on. `INVALID_CREDENTIALS` (also 401) does not do this, because the client acts on the code.
  If `['me']` held a user just before (so this person really was logged in), the redirect also carries a "session ended" note in the
  router state (not in the address). The Log in screen shows the grey "Your session has ended" banner only when that note is present.
  A reload of the Log in page drops the note, which is fine.
- **Log out:** calls `POST /api/auth/logout`, then clears all cached data (`queryClient.clear()`), so the next person on this
  device sees nothing from the last one, then goes to `/app/login`. If the server says 401 (already logged out), the client treats it as done.
- There is no app menu yet, so a small **Log out** button and "Logged in as <name>" are added to the placeholder page for `/app` pages (question 13).

**How the wedding feature plugs in later:** `weddings.service.ts` gets a real `findWeddingForUser(userId)`. The `Me` answer then
includes `wedding`, and the guards already react to it. After `POST /api/wedding`, the client refreshes `['me']`. No auth file changes.

---

## 3. Endpoints

All under `/api/auth`. Every answer has `Cache-Control: no-store` and `X-Request-Id`. Every error uses the standard body
`{ error: { code, message, details?, requestId } }`. Unknown fields in the body are removed, not refused (API 2.4).

| Method and path | Access | Input | Success | Errors |
| --- | --- | --- | --- | --- |
| `POST /signup` | Public | `{ name, email, password }` | `201` with `Me`, and the `mmm.sid` cookie | `VALIDATION_ERROR` 400, `EMAIL_EXISTS` 409, `RATE_LIMITED` 429, `ORIGIN_NOT_ALLOWED` 403 |
| `POST /login` | Public | `{ email, password }` | `200` with `Me`, and a **new** `mmm.sid` cookie | `VALIDATION_ERROR` 400, `INVALID_CREDENTIALS` 401, `RATE_LIMITED` 429, `ORIGIN_NOT_ALLOWED` 403 |
| `POST /logout` | User | none | `204`, the session is deleted and the cookie is cleared | `NOT_LOGGED_IN` 401, `ORIGIN_NOT_ALLOWED` 403 |
| `GET /me` | User | none | `200` with `Me` | `NOT_LOGGED_IN` 401 |

**Input rules (one shared Zod schema each)**
- `name`: trimmed, 1 to 80 characters (Hindi allowed).
- `email`: trimmed, made lowercase, a valid email, up to 254 characters.
- `password` at sign up: at least 8 characters, at least one letter and one number, at most 72 bytes (question 9).
- `password` at log in: only "not empty" (and at most 72 bytes). The strength rules are not checked at log in, so a wrong password and an
  unknown email always give the same `INVALID_CREDENTIALS` answer.

**The `Me` answer (API section 4)**
```
{ "user": { "id": "65f1..01", "name": "Riya Sharma", "email": "riya@example.com", "emailVerified": false } }
```
`wedding` is left out for now (it is optional in the type). `passwordHash`, `sessionVersion` and `__v` are never sent.

**Rate limit answer:** `429` with `RATE_LIMITED`, a `Retry-After` header in seconds, the standard `RateLimit-*` headers, and
`details: { retryAfterSeconds }`.

---

## 4. Database changes

### 4.1 `users` (model `User` in `server/src/modules/auth/auth.model.ts`)

| Field | Type | Rules |
| --- | --- | --- |
| `name` | Text | Required, trimmed, 1 to 80 characters |
| `email` | Text | Required, trimmed, lowercase, unique |
| `passwordHash` | Text | Required. bcrypt, cost 12. Hidden by default (`select: false`) and removed from any JSON |
| `emailVerifiedAt` | Date | Optional. Not set by this feature |
| `sessionVersion` | Number | Required, whole number, default 0. Copied into the session at login. Ready for "log out of all devices" later |
| `lastLoginAt` | Date | Optional. Set on every log in and sign up |
| `createdAt`, `updatedAt` | Date | From `timestamps: true` |

Index: `email` unique. Settings: `strict: true`, validators run on updates, `__v` removed from JSON (database document 9).

### 4.2 `sessions` (managed by `connect-mongo`, we never read it directly)

- One record per logged-in device: `_id` (the session ID), `session` (text with `userId`, `sessionVersion` and cookie settings), `expires`.
- A time-to-live index on `expires`, made by `connect-mongo`, deletes ended sessions by itself.
- `touchAfter: 24 hours`, so a busy user does not cause a database write on every request.
- `connect-mongo` reuses our one Mongoose connection (no second connection pool). It waits for the connection to be ready before using it,
  so `createApp()` can still be called before the database connects, as `health.test.ts` does today.
- Sessions are saved only when someone logs in or signs up (`saveUninitialized: false`), so visitors create no records.

No migration is needed. Both collections are new.

---

## 5. New packages, settings and your `.env`

### 5.1 Packages (each needs your approval)

| Package | Where | Why |
| --- | --- | --- |
| `express-session` | server | Sessions with a cookie (architecture 7.1) |
| `connect-mongo` | server | Stores sessions in MongoDB, so they survive restarts and can be ended at once (architecture 7.1, database 4.2) |
| `bcrypt` | server | Password hashing, cost 12 (architecture 14.1). **If it fails to install on Windows, use `bcryptjs` and log it in `decisions.md`** |
| `helmet` | server | Security headers and the content security policy (architecture 14.1) |
| `express-rate-limit` | server | Login and sign up limits, in memory, with `Retry-After` (API 2.7 and 15) |
| `@types/express-session` | server, dev | Types for `express-session`. (`@types/bcrypt` too, only if `bcrypt` has no types of its own) |
| `react-hook-form`, `@hookform/resolvers` | client | Forms with the shared Zod schema (architecture 13.2). Agreed in answer 3 |
| `vitest` (already in the repo), `jsdom`, `@testing-library/react`, `@testing-library/user-event` | client, dev | First client tests for the form and the guard. Agreed in answer 4 |

### 5.2 Settings that become required now (`server/src/config/env.ts`)

| Setting | Rule | Why |
| --- | --- | --- |
| `SESSION_SECRET` | Required, at least 32 characters | Signs the session cookie. The server does not start without it |
| `BASE_URL` | Required, a full address | The origin check allows only this site |

Tests set both values themselves in `server/test/setup.ts`. `.env.example` gets a short note for each.

### 5.3 What you add to your `.env`

```
# A long random secret. Make one with:
#   node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
SESSION_SECRET=<paste the output here>

# The address you open in the browser during development (the Vite app)
BASE_URL=http://localhost:5173
```
When you test a production build on your laptop (`npm run build`, then `npm start`, open `http://localhost:3000`), change `BASE_URL` to
`http://localhost:3000` for that run. On Render, set `BASE_URL=https://<your app>.onrender.com`, `NODE_ENV=production`
and a **different** `SESSION_SECRET`.

### 5.4 How the origin check and the cookie work in development and production

**Development.** You open `http://localhost:5173` (Vite). The browser sends `/api/...` to Vite, and Vite's proxy passes it to Express on port 3000.
- The browser sets `Origin: http://localhost:5173` on POST, PUT, PATCH and DELETE. Vite's proxy passes this header on unchanged.
  `BASE_URL` is `http://localhost:5173`, so the origin check passes.
- Express answers with `Set-Cookie: mmm.sid=...`. The browser sees the answer coming from `localhost:5173` and stores the cookie for `localhost`
  (cookies ignore the port). No `Domain` is set on the cookie.
- `secure` is **off** in development, because `http://localhost` is not HTTPS. `sameSite=lax` and `httpOnly` stay on.
- No CORS is needed, because the browser only ever talks to one address.
- Use `localhost`, not `127.0.0.1`. The origin `http://127.0.0.1:5173` is not `BASE_URL`, so changes would be refused with `ORIGIN_NOT_ALLOWED`.

**Production (Render).** One Express process serves the app and the API at the same address, for example `https://yourapp.onrender.com`.
- `BASE_URL` is that address, so the origin check passes for our own pages and refuses every other site.
- `secure` is **on**: the cookie is only sent over HTTPS.
- Render ends HTTPS in front of our server and forwards plain HTTP. We set `app.set('trust proxy', 1)` in production, so Express knows the
  request was HTTPS (needed for a `secure` cookie to be sent at all) and the rate limiter sees the real visitor IP, not Render's.
- Later, in subdomain mode (`riya-arjun-27feb.makemymarriage.com`), the origin check will also allow `*.BASE_DOMAIN` for the guest RSVP routes.
  That is added with the guest page, not now.

**Origin check rules (`middleware/originCheck.ts`, on everything under `/api`)**
- Only POST, PUT, PATCH and DELETE are checked. GET is never checked.
- Allowed only if the `Origin` header equals the origin of `BASE_URL` exactly.
- A missing `Origin` header is refused too (question 6). Modern browsers always send it on these methods.
- Refused: `403 ORIGIN_NOT_ALLOWED`. The job and webhook routes will skip this check when they are built (API 2.2).

**Cookie settings (architecture 7.1):** name `mmm.sid`, `httpOnly`, `sameSite=lax`, `secure` only in production, `path=/`, lifetime 30 days,
`rolling: false` (30 days from login, not from the last visit; question 10), `resave: false`, `saveUninitialized: false`.

**helmet:** default headers, plus a content security policy for the production pages: our own scripts, styles, fonts and images only
(`'self'`, `data:` for images), no frames, no plugins. YouTube and photo storage addresses are added with their features.
In development the page comes from Vite, so the policy only applies to API answers there. HSTS is sent in production only.

---

## 6. Files to create or change, in build order

**Shared** (used by both sides)
1. `shared/src/constants.ts`: add `AUTH` (session days 30, bcrypt cost 12, password min 8, max 72 bytes, name max 80, email max 254,
   cookie name `mmm.sid`) and `RATE_LIMITS` (login 5 per 15 min, sign up 10 per 60 min).
2. `shared/src/schemas/auth.ts`: `emailSchema`, `newPasswordSchema`, `signupSchema`, `loginSchema`. Export from `schemas/index.ts`.
   Messages are translation keys such as `validation.passwordNeedsNumber` (question 5).
3. `shared/src/api-types.ts`: `Me`, `SignupInput`, `LoginInput` (the inputs come from the Zod schemas).
4. `shared/src/schemas/auth.test.ts`.

**Server**
5. `server/src/config/env.ts`: make `SESSION_SECRET` (32+) and `BASE_URL` required. Update `server/test/setup.ts` and `.env.example`.
6. `server/src/config/session.ts`: builds the `express-session` middleware with the `connect-mongo` store and the cookie settings.
   A small `sessionCookieOptions(nodeEnv)` function so the cookie settings can be unit tested.
7. Middleware, one file each in `server/src/middleware/`:
   - `securityHeaders.ts` (helmet settings)
   - `originCheck.ts`
   - `rateLimit.ts`: `createRateLimiters()` returns `login` and `signup` limiters. They are made inside `createApp()`, so each test app starts with clean counts.
     The login key is `ip + lowercase email`, and only failed tries count (`skipSuccessfulRequests`, PRD AUTH-6; question 12).
   - `validate.ts`: `validate(schema)` checks `req.body` with Zod and replaces it with the cleaned value.
   - `requireAuth.ts`: reads `userId` from the session, asks the auth service for the user, checks `sessionVersion`, puts `req.user` and
     `req.wedding` (always empty for now) on the request. Otherwise `401 NOT_LOGGED_IN`, and a broken session is deleted.
8. `server/src/modules/auth/auth.model.ts`: the `User` model (section 4.1).
9. `server/src/modules/weddings/weddings.service.ts`: one function, `findWeddingForUser(userId)`, that returns nothing for now, with a comment
   saying the wedding feature fills it in. This is the plug-in point.
10. `server/src/modules/auth/auth.service.ts`: `signup`, `login`, `getSessionUser`, `buildMe`. Business rules only, no HTTP.
11. `server/src/lib/session.ts`: small promise helpers `startSession(req, user)` (regenerate the session ID, then save `userId` and
    `sessionVersion`) and `endSession(req, res)` (destroy and clear the cookie).
12. `server/src/modules/auth/auth.controller.ts`: `signup`, `login`, `logout`, `me`. Each reads the request, calls one service function,
    uses the session helpers and responds. No try/catch.
13. `server/src/modules/auth/auth.routes.ts`:
    - `POST /signup` → signup limiter, `validate(signupSchema)`, controller
    - `POST /login` → `validate(loginSchema)`, login limiter, controller (the limiter needs the email from the cleaned body)
    - `POST /logout` → `requireAuth`, controller
    - `GET /me` → `requireAuth`, controller
14. `server/src/app.ts`: trust proxy (production), helmet first, request logger, JSON reader, then on `/api`: no-store header,
    origin check, session, `/api/auth` routes, not found. Static files and `/health` do not touch sessions.
15. `server/src/lib/logger.ts`: also hide `res.headers["set-cookie"]` and `*.passwordHash` in logs (cookies and passwords are never logged).
16. Server tests (section 8).

**Client**
17. `client/src/features/auth/api.ts`: `getMe`, `signup`, `login`, `logout`, typed with the shared types.
18. `client/src/features/auth/hooks/`: `useMe` (returns `Me` or `null`), `useLogin`, `useSignup`, `useLogout`.
19. `client/src/lib/queryClient.ts`: on any failed query or change with code `NOT_LOGGED_IN`, set `['me']` to `null`.
20. `client/src/features/auth/safeNext.ts`: checks the `next` address (section 2.2).
21. `client/src/components/`: `TextField` and `PasswordField` (label, icon, error line with icon, red border, disabled look,
    48 px tall, 16 px text on phones), `Alert` (the red error banner and the grey info banner), `Spinner`. They will be reused by later forms.
22. `client/src/features/auth/components/`: `AuthLayout` (the shared frame), `BrandPanel` (the left panel), `RepliesCard` and
    `StepsCard` (the two left cards), `AuthSwitch`, `LoginForm`, `SignupForm`, `PasswordStrength` (the 4-part bar and the checklist),
    `RetryCountdown` (the "You can try again in 14:32" line).
23. `client/src/features/auth/AuthPage.tsx`: the screen, with `mode` `login` or `signup`. `client/src/features/auth/passwordStrength.ts`:
    a small pure function that says which rules are met and how many bar parts to fill, so it can be unit tested.
    `client/src/index.css`: the two new colour tokens `error-soft` and `error-dark`.
24. `client/src/routes/guards/`: `RequireAuth.tsx`, `RequireWedding.tsx`, `RedirectIfLoggedIn.tsx`.
25. `client/src/routes/router.tsx`: wrap the routes in the guards as in section 2.2.
26. `client/src/routes/PlaceholderPage.tsx`: show "Logged in as <name>" and a Log out button on `/app` pages.
27. `client/src/locales/en/translation.json`: `auth.*` and `validation.*` texts. No text is written inside components.
28. Client tests (section 8). `client/package.json` gets a `test` script, and the root `npm test` runs it too.
29. `docs/decisions.md`: one new section for this feature (list in section 10, last row).

---

## 7. Rules and edge cases

| Case | What happens |
| --- | --- |
| Sign up with an email that already exists | `409 EMAIL_EXISTS`. The Email field shows "An account with this email already exists. Log in instead", and the link opens Log in with the email filled in. If two sign ups race, the unique index stops the second one, and its duplicate-key error is turned into the same `EMAIL_EXISTS` |
| Email in different upper and lower case (`Riya@Example.com` and `riya@example.com`) | The schema trims and lowercases before anything else, and Mongoose lowercases again. So they are the same account, both at sign up and at log in |
| Wrong password, or an email that has no account | Always `401 INVALID_CREDENTIALS` with the same message. For an unknown email the server still runs one bcrypt compare against a fixed dummy hash, so the answer takes about the same time and timing does not reveal which case it was |
| 6th failed login in 15 minutes for the same IP and email | `429 RATE_LIMITED` with `Retry-After`. Successful logins do not count. Another email from the same IP is not blocked by this limit. The screen disables **Log in** and counts down to zero, then enables it again |
| The person changes the email while the login countdown runs | The button stays disabled until the countdown ends. The limit is for one IP and email, so a different email might work, but the screen does not try to guess. This keeps the screen simple |
| 11th sign up from one IP in an hour | `429 RATE_LIMITED`. The **Create account** button stays disabled until the wait is over |
| Session expiry | The cookie and the session record both end 30 days after login. After that `GET /api/auth/me` answers 401 and the guard sends the user to login |
| Session record deleted (log out on the server, or deleted in Atlas) | The next request answers 401. The client sends the user to login with `next` |
| User deleted, or `sessionVersion` changed | `requireAuth` deletes the session and answers 401 (ready for "log out of all devices" later) |
| A logged-in user opens `/app/login` or `/app/signup` | Redirect to `/app` (has a wedding) or `/app/setup` (no wedding) |
| A logged-in user logs in again as someone else (another tab, for example) | Allowed. The old session ID is replaced by a new one for the new user |
| A 401 while using the app | `NOT_LOGGED_IN` sets "me" to empty, and the guard sends the user to login with `next` = the current page and the grey "Your session has ended. Please log in again." banner. After login they come back |
| A person who was never logged in opens an `/app` page | Sent to login with `next`, but **without** the "session ended" banner |
| Double submit (double click, Enter twice) | The button is disabled while sending. On the server, sign up is protected by the unique email index, and log in is safe to repeat |
| Logged out and opens `/app/events` | Redirect to `/app/login?next=/app/events`. After login, `next` is used, then the wedding guard sends them to `/app/setup` |
| `next=https://evil.example` or `//evil.example` | Ignored, the user goes to `/app` |
| Body with extra fields (`{ "email": ..., "isAdmin": true }`) | Extra fields are removed |
| Body with a MongoDB trick (`{ "email": { "$ne": null } }`) | Refused with `VALIDATION_ERROR`, because email must be text |
| A password longer than 72 bytes | Refused with a clear message (bcrypt ignores everything after 72 bytes, so we do not accept it) |
| Name or password with Hindi letters | Allowed. The password length rule counts bytes, so a long Hindi password may reach 72 bytes sooner |
| Changing request from another website, or with no `Origin` | `403 ORIGIN_NOT_ALLOWED` |
| Database down, or no connection | `/api/auth/*` answers `500 SERVER_ERROR` (or the request never arrives). The screen shows "Something went wrong on our side. Please try again." with the typed text kept |
| Log out when already logged out | The server answers 401. The client treats it as logged out and goes to login |
| Passwords, cookies and hashes in logs | Never. The logger hides them |

---

## 8. Tests to write

**Shared (Vitest)**
- `auth.test.ts`: email is trimmed and lowercased; bad emails are refused; the password needs 8+ characters, a letter and a number;
  73 bytes are refused; a Hindi name is accepted; unknown fields are removed; the login schema does not check password strength.

**Server (Vitest + Supertest + in-memory MongoDB).** A small helper makes a test app and an agent that keeps cookies and sends the right `Origin`.
Users and sessions are cleared between tests.
- **Sign up:** `201` with `Me` and a cookie; the user is saved with a lowercase email; `passwordHash` starts with `$2b$12$` and is not the password;
  the answer contains no `passwordHash`, `sessionVersion` or `__v` (deep check); an email that exists in another case gives `409 EMAIL_EXISTS`;
  two sign ups at once with one email give one `201` and one `409`; missing or weak fields give `400 VALIDATION_ERROR` with field details.
- **Log in:** right password gives `200` with `Me`; the cookie's session ID is different from the one before login, and the old cookie no longer works;
  `lastLoginAt` is set; a wrong password and an unknown email give exactly the same status, code and message; an upper-case email logs in.
- **Me and the guard:** no cookie gives `401 NOT_LOGGED_IN`; with a cookie it gives `Me` without `wedding`; after the session record is deleted it gives 401;
  after `sessionVersion` changes it gives 401; after the user is deleted it gives 401.
- **Log out:** `204`; the session record is gone; the cookie is cleared; `GET /me` with the old cookie gives 401.
- **Cookie:** `mmm.sid` has `HttpOnly`, `SameSite=Lax`, `Path=/` and expires in about 30 days; a sessions record exists with a TTL index on `expires`;
  `sessionCookieOptions('production')` has `secure: true`, and `'development'` has `secure: false`.
- **Rate limits:** 5 wrong logins give 401, the 6th gives `429 RATE_LIMITED` with `Retry-After`; successful logins do not use up the limit;
  another email from the same IP still works; the 11th sign up in an hour gives 429.
- **Origin check:** POST with a wrong `Origin` gives `403 ORIGIN_NOT_ALLOWED`; POST with no `Origin` gives 403; GET without `Origin` is fine.
- **Headers:** answers include helmet headers (for example `X-Content-Type-Options: nosniff`, a `Content-Security-Policy`), and `Cache-Control: no-store` on `/api`.
- **Settings:** the server refuses to start without `SESSION_SECRET` or with a short one (test of the env schema).
- The existing `health.test.ts` keeps passing.

**Client (Vitest + jsdom + Testing Library, answer 4).** The API calls are replaced by a fake in the tests, so each state from the
Stitch frames can be shown on purpose.
- `safeNext`: accepts `/app/events`, refuses `https://...`, `//...`, `/\...` and `/` outside `/app`.
- `passwordStrength`: `abc` meets no rule; `abcdefgh` meets two; `secret123x` meets all three; the parts to fill follow question 17.
- `AuthPage`, one test per frame:
  - the switch changes the address and the heading, and keeps the typed email;
  - **field errors**: an empty Log in shows "Enter your password", `riya@` shows "Enter a valid email address"; an empty Sign up shows
    "Enter your name", "Enter a valid email address", "Create a password";
  - **weak password**: `abc` shows the red line, a red cross on "8 or more characters", and no request is sent;
  - **wrong password**: the red banner "That email or password is not right. Please try again." and both values kept;
  - **email already used**: the line under Email and a "Log in instead" link that opens Log in with the email filled in;
  - **too many attempts**: the banner, a disabled button, and on Log in the countdown from `Retry-After` (with fake timers it reaches zero
    and the button works again);
  - **loading**: fields and button disabled, "Logging in..." or "Creating your account...", and a second click sends nothing;
  - **session ended**: the grey banner shows only when the router state says so;
  - **server error**: the red "Something went wrong on our side" banner and the values kept;
  - "Forgot password?" shows the coming-soon note.
- Guards: logged out on `/app/events` goes to login with `next`; logged in without a wedding on `/app` goes to `/app/setup`;
  logged in on `/app/login` goes to `/app/setup`.

All four checks (`npm test`, `npm run lint`, `npm run typecheck`, `npm run build`) must pass.

---

## 9. "Done" checklist (by hand)

**Browser** (`npm run dev`, open `http://localhost:5173`)
- [ ] At desktop width, `/app/login` and `/app/signup` match their Stitch frames ("Make My Marriage - Log in", "Sign up - empty"),
      apart from the shared frame chosen in question 15. Pressing the switch does not make the page jump.
- [ ] At 360 px wide: no left panel, logo row on top, no sideways scrolling, inputs 48 px tall.
- [ ] The switch changes the address between `/app/login` and `/app/signup`, and "Create an account" / "Log in" links do the same. The typed email stays.
- [ ] "Back to home" goes to `/`. "Forgot password?" shows the coming-soon note.
- [ ] Press **Log in** and **Create account** with empty fields: the messages match "Log in - field errors" and "Sign up - field errors".
- [ ] Type `abc` as a Sign up password and send: it matches "Sign up - weak password", and no request appears in the Network tab.
- [ ] Type a good password: the checklist ticks turn teal and the bar fills, as in "Sign up - filled".
- [ ] Sign up with good details: you see the "Creating your account..." state briefly, then land on `/app/setup` and see "Logged in as <your name>".
- [ ] DevTools → Application → Cookies: `mmm.sid` is `HttpOnly`, `SameSite Lax`, expires in 30 days. `document.cookie` in the console does not show it.
- [ ] Sign up again with the same email in capitals: it matches "Sign up - email already used", and "Log in instead" opens Log in with the email filled in.
- [ ] Log out: you go to `/app/login` with **no** "session ended" banner, the cookie is gone, and opening `/app/setup` sends you back to login.
- [ ] Log in with a wrong password, then with an unknown email: the same banner both times, as in "Log in - wrong password". The typed values stay.
- [ ] 6 wrong passwords in a row for one email: it matches "Log in - too many attempts", the countdown runs, and the button works again when it ends
      (to test quickly, restart the server, which clears the in-memory limit).
- [ ] 11 sign ups in an hour from your browser: it matches "Sign up - too many attempts".
- [ ] Stop the server (`Ctrl+C` on the server only) and press **Log in**: it matches "Log in - server error". The same for Sign up.
- [ ] Log in correctly: you land on `/app/setup`. The `mmm.sid` value is different from before.
- [ ] While logged in on `/app/setup`, delete your session record in Atlas. Wait 30 seconds, switch to another browser tab and back
      (the app checks again who you are): you land on Log in with the grey "Your session has ended. Please log in again." banner
      ("Log in - session ended"). A full page reload instead shows Log in **without** the banner, because the app no longer remembers you were logged in.
- [ ] While logged in, open `/app/login`: you are sent to `/app/setup`.
- [ ] Logged out, open `/app/events`: you go to `/app/login?next=/app/events`. After login you end on `/app/setup` (no wedding yet).
- [ ] Network tab: API answers have `X-Content-Type-Options`, `Content-Security-Policy` and `Cache-Control: no-store`.
- [ ] Double-click **Log in** quickly: only one request is sent.

**Atlas** (database `mmm_dev`)
- [ ] `users` has your record: email in lowercase, `passwordHash` starting with `$2b$12$`, `sessionVersion: 0`, `lastLoginAt` set, no plain password anywhere.
- [ ] `users` indexes include a unique index on `email`.
- [ ] `sessions` has one record per logged-in browser, with `expires` about 30 days ahead. Its indexes include a TTL index on `expires`.
- [ ] After log out, that session record is gone.
- [ ] Delete your session record by hand, then reload the app: you are back on the login page.

**Security quick checks** (in a terminal, while `npm run dev` runs)
- [ ] `curl -i -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -H "Origin: https://evil.example" -d "{}"` → `403 ORIGIN_NOT_ALLOWED`.
- [ ] The same without the `Origin` header → `403`.
- [ ] Production build on your laptop (`BASE_URL=http://localhost:3000`, `npm run build`, `npm start`): the landing page and the login page look right
      and the browser console shows no "Content Security Policy" errors.

**Checks:** `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` all pass.

---

## 10. Risks

| Risk | What could happen | What we do |
| --- | --- | --- |
| `bcrypt` is a native package | It may fail to install on Windows with Node 24 | Use `bcryptjs` (same API, pure JavaScript, slower) and log it in `decisions.md` |
| `connect-mongo` and Mongoose 9 may want different MongoDB driver versions | `npm install` warns or fails on a peer dependency | Stop and tell you. Options: a matching `connect-mongo` version, or a small store of our own (one file, about 50 lines) |
| `trust proxy` on Render | If the number of proxies is wrong, rate limits see every visitor as one IP, or an attacker can fake the IP | After the first deploy, check the logged IP. Change the number if needed |
| Rate limits live in memory | They reset when the server restarts or the free server sleeps | Accepted in the documents (API 15) for one server |
| `EMAIL_EXISTS` reveals that an account exists | Someone could check whether an email is registered | Accepted in API 5. The sign up limit slows this down |
| Login limit is per IP and email | One IP can try one password on many emails | The general limit of 300 per minute comes later. Noted |
| No email verification yet | Someone could sign up with another person's email | The email feature adds verification. Until then nothing is sent by email, so no harm is done |
| The new content security policy | It might block something on the landing page in production (an inline style, a font) | Checked in the "done" list with a production build |
| Opening the app at `127.0.0.1` | Changing requests are refused | Use `localhost`. Written in section 5.4 |
| The Log in and Sign up frames use two different layouts, and the Sign up frames differ from each other (input style, heading font) | Following every frame exactly would make the page jump when the switch is pressed | Question 15 picks one shared frame. The differences are listed in `decisions.md` |
| The sign up wait is "in an hour" in the frame, but the real wait can be shorter | The text could be wrong | The text uses the real `Retry-After`: "in an hour" when 60 minutes or more are left, otherwise "in N minutes" |
| `decisions.md` rows to add | — | bcrypt or bcryptjs; verification email skipped; `SESSION_SECRET` and `BASE_URL` now required; 72-byte password limit; validation messages as translation keys; login limit counts failures only; the shared frame (question 15) and the phone layout; colour mapping and the two new tokens `error-soft` and `error-dark`; inputs 16 px on phones; the strength bar rule (question 17); which fields turn red on a wrong login (question 16); the session-ended note in router state; member pages need a wedding; trust proxy; new packages |

---

## 11. Questions for you (each with my recommendation)

### Answered (30 November 2026)

| # | Question | Answer |
| --- | --- | --- |
| 1 | Build Sign up from the Log in design? | **No.** The Sign up and all state frames now exist in Stitch. Build from them (done in section 2.1) |
| 2 | Hide the left panel below 1024 px, small logo on top | Yes |
| 3 | `react-hook-form` and `@hookform/resolvers` | Yes |
| 4 | Client tests with `jsdom` and Testing Library | Yes |
| 5 | Validation messages are translation keys | Yes |
| 6 | Refuse a changing request with no `Origin` | Yes |
| 7 | `BASE_URL=http://localhost:5173` in development | Yes |
| 8 | Member pages need a wedding (else `/app/setup`) | Yes |
| 9 | Password at most 72 bytes | Yes |
| 10 | Session lifetime | Fixed, 30 days from login |
| 11 | Skip the verification email for now | Yes |
| 12 | Login limit counts only failed logins | Yes |
| 13 | Temporary Log out button on placeholder pages | Yes |
| 14 | `User` model in the auth module | Yes |

### New questions from the Stitch frames

15. **One shared frame for Log in and Sign up.** The two sets of frames use different layouts:

    | | Log in frames | Sign up frames |
    | --- | --- | --- |
    | Panel widths | 45% dark, 55% form | 50%, 50% |
    | Log in / Sign up switch | Full width, above the heading | Small pill, top right corner |
    | "Back to home" | Top right of the white panel | Top right of the dark panel |
    | Left heading | Inter, 56 px | Newsreader serif, 42 to 48 px (Inter in "Sign up - empty") |
    | Inputs | 48 px, light border | 40 to 44 px, shadow only or grey fill (differs between frames) |

    Because one switch moves between them, following each frame exactly makes the whole page jump.
    **Recommended:** use the Log in frame for both (the table's left column), and inside it use everything Sign up-specific from the
    Sign up frames: the "three steps" card, the heading and subtitle, the fields, the strength bar and checklist, the button with an arrow,
    the footer line "Your guest list and photos stay private." and all the state texts. The Log in frames agree with each other, and their 48 px
    inputs match the PRD's touch size. Alternative: use the Sign up frame for both, or keep two layouts.
16. **Red border on a wrong login.** "Log in - wrong password" puts a red border on the Password field only. The server never says which part
    was wrong (on purpose), so a red password can make someone think their email is right when it is not.
    **Recommended:** red border on **both** fields, with the banner unchanged. Alternative: follow the frame exactly (password only).
17. **How the 4-part strength bar fills.** The frames show 1 red part for `abc` and 3 teal parts for `secretPassword123`, but no rule.
    **Recommended:** one part for each rule met (8 or more characters, a letter, a number), and the 4th part for a stronger password
    (12 or more characters, or a symbol). The parts are teal, except that after a refused send the filled parts are red until all three
    rules are met. Only the three rules are required; the 4th part is just encouragement.

---

## Verification (how I will prove it works when building)

Run `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` and report the real results. Then you go through the checklist in section 9 in the browser and in Atlas.
