# Decision log

Every deviation from, or addition to, the four documents is recorded here with the reason. Newest at the bottom.

## 2026-11-30 · Project scaffold

### Choices made with the product owner

| # | Decision | Reason |
| --- | --- | --- |
| 1 | Node.js **24** (`.nvmrc` 24, `engines` >=24), not the current LTS (26) | Owner's choice. Node 24 is still a supported LTS line, and every package supports it |
| 2 | TypeScript **6.0.3**, not the latest 7.0 | `typescript-eslint` supports TypeScript only below 6.1 |
| 3 | At startup only `MONGODB_URI` is required. `NODE_ENV` defaults to `development`, `PORT` to `3000`, `EMAIL_DAILY_CAP` to 100, and the photo limits to 1000 and 100. Every other setting in architecture 17.3 is optional until its feature is built, and then becomes required here | So the scaffold runs without email or storage accounts. Each later change to this rule is logged below |
| 4 | Extra packages not named in the architecture document: `tsx` (runs the server in dev), `concurrently` (one `npm run dev` that also works on Windows), `@fontsource-variable/inter` and `@fontsource-variable/fraunces` (self-hosted fonts that fit the content security policy), plus the required companions `i18next`, `@vitejs/plugin-react`, `@tailwindcss/vite`, `typescript-eslint`, `@eslint/js`, `globals`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `eslint-config-prettier`, `@types/*` | Needed to run, lint and style the stack the documents choose |
| 5 | `npm run e2e` is a placeholder. Playwright is not installed yet | It is added with the first real browser flow, to avoid the large browser download now |
| 6 | Client routes added to architecture 13.1: `/app/verify-email/:token` (target of the verification email link), `/:slug` (invitation-only page in path mode), `/:slug/p/:photoToken` (photo link in path mode, PRD section 9), and `*` (not found) | They were implied by the PRD and API but missing from the route table |
| 7 | The error code list lives in `shared/src/errors.ts` (code to status), and the server's `AppError` reads the status from it | Client and server use exactly the same codes |
| 8 | No client unit tests yet | They need jsdom and Testing Library, which are added with the first real screen |

### Resolved by the "later document wins" rule

| Topic | Followed | Instead of |
| --- | --- | --- |
| Error body | API 3.1: `{ error: { code, message, details?, requestId } }` and the 43 codes in API 3.2 | Architecture 5.4 (no `requestId`, `details` always a list) |
| Dates and times | Database 2: `YYYY-MM-DD` and `HH:mm` text | Architecture 4 and 5.5 ("stored in UTC", ISO text) |
| Guest page states | API 11: `notLive`, `invitationOnly` | Architecture 8.6: `not_live`, `invitation_only` |
| Organizer invite statuses | Database 4.6: `pending, accepted, cancelled, expired` | PRD 7.3: Pending, Active, Expired, Removed |
| Reserved slugs | Database 5.4 (18 words) | PRD 9 (8 words), Architecture 8.1 (10 words) |
| Delete wedding | API 6: `POST /api/wedding/delete` | Architecture 5.7: `DELETE /api/wedding` |
| Photo size | 15 MB before the phone resizes it, 5 MB stored (API decision 6) | A single 15 MB limit |

### Small technical choices

| # | Decision | Reason |
| --- | --- | --- |
| 1 | `makeSlug()` writes the day without a leading zero (`5mar`, `27feb`). Each name is cut to 16 characters. A name with no Latin letters (for example Hindi) is skipped, and `wedding` is used if both names are skipped | Matches the PRD example, always fits in 40 characters, and is always a valid slug |
| 2 | The shared package is read from `src/` in dev (Vite alias, the `development` export condition for tsx, and Vitest) and from compiled `dist/` by the production server | `npm run dev` works right after cloning, with no build step |
| 3 | `AppError(code, message, details?)` takes no status. The status comes from the code | A code can never be sent with the wrong status |
| 4 | Network failures in `apiFetch` become `ApiError` with code `SERVER_ERROR` and status 0 | API 16.3 treats "no connection" like a server error. No new code is invented |
| 5 | The request logger replaces tokens in paths (`/g/`, `/p/`, `/guest/`, `/reset/`, `/invite/` and others) with `:token` | Architecture 14.1: tokens are never logged |
| 6 | Option labels (for example "Decor and flowers") are not in `shared/src/constants.ts`. Only the stored values are | PRD GEN-1: all visible text lives in `client/src/locales` |
| 7 | Tailwind breakpoints are replaced with `tablet` (600 px) and `desktop` (1024 px). Phone is the default | PRD section 4 breakpoints |
| 8 | Planning app design tokens (stone, card border, ink, secondary ink, burgundy, teal, error red) and the Inter and Fraunces fonts | Given by the product owner. The documents define only the guest theme colours |
| 9 | The three guest theme files exist but are empty, and are not loaded yet | Product owner's instruction. The PRD 7.12 values are added with the guest page |
| 10 | Server tests set `BASE_URL` in `test/setup.ts` | Vitest puts its own `BASE_URL="/"` into `process.env`, which clashes with our setting |

### Noted for later (no action in the scaffold)

- PRD 5 says only owners edit the welcome message, but API 6 lets members `PATCH` it. Settle this when the wedding settings feature is built.
- The modules `rsvp`, `guestPage`, `reminders` and `card` have no collection of their own, but each has an empty `.model.ts`. Decide where the `invitations`, `emailQueue` and `jobRuns` models live when each feature is built.
- The git branch was renamed from `master` to `main`. It still tracks `origin/master`, which no longer exists. Set the upstream on your first push.

## 2026-11-30 · Landing page

| # | Decision | Reason |
| --- | --- | --- |
| 1 | New package `lucide-react` for icons | The Stitch design loads Google's Material Symbols font from Google's servers. Lucide icons look close, are bundled with the app, and only the icons used are shipped. Approved by the product owner |
| 2 | Extra colour tokens in `client/src/index.css`: `burgundy-dark`, `hero-mid`, `stone-frame`, `stone-muted`, `teal-light`, `teal-soft`, `silver` | Used by the Stitch landing page design |
| 3 | The five strip photos are copied from the Stitch design into `client/public/landing/` | The page loads no images from other websites. Approved by the product owner |
| 4 | Two spots use a 768 px breakpoint (`min-[48rem]:`) instead of `tablet` or `desktop`: the top menu links and the sidebar in the hero picture | That is where the design shows them; at 600 px they do not fit |
| 5 | Phones show no menu button; the section links are hidden there, as in the design | Product owner's choice |

## 2026-11-30 · Landing page: Photos and "Stop juggling" sections

| # | Decision | Reason |
| --- | --- | --- |
| 1 | The moving photo strip ("Moments") is replaced by the new "Photos" section, as in the latest Stitch design | Product owner's request. Nothing on the page scrolls by itself any more |
| 2 | Photo captions match our five local photos. The design's "Dance floor" photo is not used | The owner asked to reuse the images in `client/public/landing` only |
| 3 | The "Before" card's chat, notebook, sticky note and spreadsheet sit on a small grid instead of loosely on top of each other | In the design the sticky note covers the chat card's title. The owner asked that no text is covered |
| 4 | The design's one-off warm greys and amber are mapped to existing tokens (`stone-muted`, `stone-frame`, `card-border`, `ink-secondary`, `burgundy`, `error`) | The owner asked to use only existing tokens |
| 5 | Each budget category shows a thin bar for its share of the money spent | The owner asked for category bars; the design shows only amounts |
| 6 | "Stop juggling" cards sit side by side from 768 px (`min-[48rem]:`) | Where the design places them (same breakpoint as landing page decision 4) |

## 2026-11-30 · Landing page: FAQ, final band and footer

| # | Decision | Reason |
| --- | --- | --- |
| 1 | The final band and the footer form one dark block; the old white footer bar is removed | Product owner's request, as in the latest Stitch design |
| 2 | The design's grey `#9AA0AA` (footer column titles, "Coming soon" rows, copyright) is shown as white at 60% opacity | It is not one of our colour tokens; 60% white looks the same on the dark background |
| 3 | The footer's "Guest page" link scrolls to the guest page demo section (`#guest-page`), not to Features as in the design | The page has its own guest page section |
| 4 | The footer columns use the page's 1440 px content container, not the design's narrower 1152 px one, and split into four columns from 1024 px (`desktop`) | The owner asked for the page's container. Four columns are too narrow below 1024 px |
| 5 | The open FAQ item's 3 px burgundy bar is drawn on top of the card instead of as a thicker left border | The question text does not move when an item opens or closes |
| 6 | The FAQ helper text "Click to expand. Only one question opens at a time." is not shown | Product owner's request |
| 7 | "Privacy" and "Terms" in the footer link to `#` for now (TODO in `footerLinks.ts`) | Those pages do not exist yet |

## 2026-11-30 · Authentication, stage A (server)

Plan: `docs/plans/auth.md`. The screen decisions are added with stage B (the client).

| # | Decision | Reason |
| --- | --- | --- |
| 1 | New server packages: `express-session`, `connect-mongo` 6, `bcrypt` 6, `helmet`, `express-rate-limit`, and the dev types `@types/express-session` and `@types/bcrypt`. `bcrypt` installed and runs on Windows, so `bcryptjs` was not needed | Named in architecture 7.1 and 14.1. `bcrypt` 6 has no types of its own |
| 2 | `SESSION_SECRET` (at least 32 characters) and `BASE_URL` are now required at startup (changes scaffold decision 3) | Sessions and the origin check need them |
| 3 | Sign up does not queue the verification email (API 5 says it does) | Email verification waits for the email feature (owner's answer 11) |
| 4 | Passwords are refused above 72 bytes, at sign up and at log in. Log in only checks that a password was typed, not its strength | bcrypt ignores everything after 72 bytes. A weak or wrong password at log in always gives the same `INVALID_CREDENTIALS` |
| 5 | Zod messages in `shared/src/schemas` are translation keys (`validation.*`), and `VALIDATION_ERROR` details carry those keys | All visible text stays in `translation.json` (owner's answer 5) |
| 6 | The login limit counts failed logins only (PRD AUTH-6), not every attempt (architecture 14.2). It is keyed by IP and the cleaned lowercase email, so it runs after validation. The sign up limit runs before validation and counts every request | A person who logs in and out is never blocked (owner's answer 12) |
| 7 | Sessions are not refreshed on each visit ("touch" is switched off), instead of `touchAfter: 24h` from the plan | express-session moves the record's end date forward on every visit, so the record would outlive the cookie. Switching it off keeps both at exactly 30 days from login (owner's answer 10) and saves a database write per request |
| 8 | A changing request with no `Origin` header is refused with `ORIGIN_NOT_ALLOWED`. In development `BASE_URL` is `http://localhost:5173` | Browsers always send it (owner's answers 6 and 7) |
| 9 | `trust proxy` is set to 1 in production only | Render puts one proxy in front of the server. Check the logged IP after the first deploy |
| 10 | The content security policy allows only `'self'` (and `data:` images). `upgrade-insecure-requests` is sent only when `BASE_URL` is HTTPS, and HSTS only in production | A local production test on `http://localhost:3000` must keep working |
| 11 | `runValidators` is switched on once for every model in `server/src/config/db.ts` | Database document 9 asks for it on every model |
| 12 | When a session's user is deleted or their `sessionVersion` changed, `requireAuth` deletes that session record and clears the cookie | Ready for "log out of all devices" later |

## 2026-11-30 · Authentication, stage B part 1 (client foundation and Log in)

Plan: `docs/plans/auth.md`, steps 17 to 23 for Log in. Sign up, the guards and Log out come next.

| # | Decision | Reason |
| --- | --- | --- |
| 1 | New client packages: `react-hook-form`, `@hookform/resolvers`, and for tests `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event` and `@testing-library/dom` | Agreed in answers 3 and 4. `@testing-library/dom` is not in the plan, but `@testing-library/react` needs it. Approved by the owner on 30 November 2026 |
| 2 | Both Log in and Sign up use the Log in frame: dark panel 45%, white panel 55%, full-width switch, 48 px inputs | Owner's answer 15. The page does not jump when the switch is pressed |
| 3 | Design colours mapped to tokens: gradient middle `#291624` → `hero-mid`, `#BFE3DE` → `teal-soft`, `#D92D20` → `error`, `#F7F5F2` → `stone`, `#F1ECE6` → `stone-frame`, `#ECE8E3` → `stone-muted`, `#D6D1CC` → `silver`, greys `#717684` and `#888E9E` → `ink-secondary` (full strength for text such as the legal links and "2 hours ago", so it is readable: about 6:1 instead of the frame's 3.3:1; 70% only for input placeholders), `#9DA3B4` on the dark panel → white at 60%, button hover `#581829` → `burgundy-dark`. Two new tokens: `error-soft` (`#FDECEA`) and `error-dark` (`#B42318`) | Only tokens are used (as on the landing page). The banner colours had no close token |
| 4 | A wrong login puts a red border on both fields, not only on Password as in the frame | Owner's answer 16. The server never says which part was wrong |
| 5 | While sending, the fields are read-only with the grey look, not `disabled` | A disabled field's value is dropped by the form library. It looks the same as the frame |
| 6 | The "Too many attempts" banner stays until the countdown ends; other banners go away when a field is edited | The button is still disabled, so the reason should stay on screen |
| 7 | The wait comes from the `Retry-After` header (read in `apiFetch`); if it is missing, the login window from `RATE_LIMITS` is used. The banner rounds the wait up to whole minutes | Plan 2.1 |
| 8 | The left heading scales from 40 px to 56 px between 1024 px and 1280 px wide | At 56 px, "Every ceremony." does not fit the 45% panel on a 1024 px screen |
| 9 | Inputs use 16 px text on phones and 14 px from 600 px | PRD section 4: iPhones zoom in on smaller text |
| 10 | Until the Sign up form is built, `/app/signup` shows the shared frame with the Sign up heading and a "coming in the next step" note | Owner's request for this step. The switch already works both ways and keeps the email |
| 11 | "Forgot password?" opens a small "Coming soon" note under the password field | Plan 1: forgot password waits for the email feature |
| 12 | "Privacy policy" and "Terms" link to `#` for now | Those pages do not exist yet (same as landing footer decision 7) |
| 13 | After log in the user goes to `next` (if safe) or `/app`. Until the guards are built, `/app` shows its placeholder instead of moving on to `/app/setup` | The guards are the next step |
| 14 | The Log in screen reads its router state (typed email, "session ended") once, then clears it from the browser history | Router state survives a reload and the Back button, so plan 2.3's "a reload drops the note" would not be true otherwise |
| 15 | The grey "session ended" banner and the "Coming soon" note sit inside `role="status"` areas that are always on the page; the session-ended text is filled in 100 ms after the page appears | Screen readers only read a status area whose text changes after it exists |
| 16 | After an error from the server, if keyboard focus was lost (the clicked Log in button was disabled while sending), focus moves to the Email field | Keyboard users keep their place in the form |
| 17 | Inputs use `outline-hidden` instead of `outline-none` on focus, and a red field gets a 2 px focus ring instead of 1 px | Focus stays visible in Windows high-contrast mode and on red fields |

## 2026-11-30 · Authentication, stage B part 2 (Sign up, guards and Log out)

Plan: `docs/plans/auth.md`, steps 22 to 28 for Sign up, the guards and Log out. No new packages. This replaces part 1 decisions 10
(the "coming in the next step" note is gone) and 13 (`/app` now moves on to `/app/setup` when there is no wedding).

| # | Decision | Reason |
| --- | --- | --- |
| 1 | The strength bar fills one part for each rule met (8 or more characters, a letter, a number). The 4th part fills only when all three are met **and** the password has 12 or more characters or a symbol. The 12 is `AUTH.passwordStrongLength` in `shared/src/constants.ts` (a hint only, not a rule). Filled parts are teal; after a refused send they are red until all three rules are met | Owner's answer 17. The 4th part without the three rules would look "strong" while the password is refused |
| 2 | Checklist icons: a met rule always gets a teal tick. An unmet rule gets an empty circle, or a red cross after a refused send. The "Sign up - weak password" frame shows an empty circle on "A letter" for `abc`, but `abc` has a letter, so we show a tick | The checklist must tell the truth. It follows plan 2.1 ("rules that are met get a teal tick") |
| 3 | Plan section 8 says "`abc` meets no rule". It meets one ("A letter") and fills one part, which matches the frame's one red part. The test checks the real result | A slip in the plan's test list |
| 4 | Before anything is typed, the bar is empty and one grey hint line shows. Once something is typed, the checklist replaces the hint | "Sign up - empty" shows the hint, "Sign up - filled" the checklist |
| 5 | Each checklist line has hidden text for screen readers, "(done)" or "(not done)". The bar is hidden from them | Icons alone carry no meaning for screen readers |
| 6 | Sign up "too many attempts": the banner says "in an hour" when 60 minutes or more are left, otherwise "in N minutes". The banner and the disabled button stay until the wait from `Retry-After` is over (fallback: the sign up window from `RATE_LIMITS`). There is no countdown line | Plan 2.1 and risk table. The countdown is only in the Log in frames |
| 7 | "An account with this email already exists. Log in instead" shows under Email with a red border, and goes away when Email is edited. The link opens Log in with the typed email. `TextField`'s error line can now hold a link | Plan 2.1 and the "email already used" frame |
| 8 | Sign up's footer shows a lock and "Your guest list and photos stay private." left of the legal links (on phones, above them). Log in keeps the links centred | From the Sign up frames, inside the shared frame (answer 15) |
| 9 | "Get started in three steps" card: styled like the Log in "Replies" card (same border, corners and shadow). Frame colours mapped to tokens: teal `#006A63` → `teal`, badge background → `stone`, upcoming step circle → `stone-muted` with a `silver` dot, done step row → `stone` | Same look in both modes; only tokens are used |
| 10 | The guards are layout routes in `router.tsx`. `RedirectIfLoggedIn` sends a user with a wedding to a safe `next` (or `/app`) and a user without one to `/app/setup` | After log in or sign up, the forms do not move the user. Only this guard does, so there is one move and nothing to fight over |
| 11 | `/app/setup` has a fourth small guard, `RequireNoWedding` (in `RequireWedding.tsx`): a user who already has a wedding goes to `/app` | Plan 2.2 asks for this, but section 2.3 lists only three wrappers |
| 12 | "Session ended" is decided in `RequireAuth`: if it showed a user and "who is logged in" then becomes empty, the redirect to Log in carries `sessionEnded` in the router state. This covers both a `/api/auth/me` check that answers 401 and a `NOT_LOGGED_IN` from any other call. After a reload it starts empty, so no note | Plan 2.3 |
| 13 | `next` is written with readable slashes (`/app/login?next=/app/events`); everything else in it is encoded | Matches the plan's checklist and stays safe |
| 14 | While the app asks who is logged in, guarded pages and Log in / Sign up show a centred spinner. If that question fails (server down) with no earlier answer, app pages show the "Something went wrong" banner and a "Try again" button; Log in and Sign up still show their form | The plan only says "a spinner while loading". A page must show something when the server cannot be reached |
| 15 | The temporary bar on placeholder `/app` pages shows "Logged in as <email>" (plan 2.3 said the name) | Owner's request for this stage |
| 16 | Log out clears the cache and moves to `/app/login` in the same step. If the server fails (not 401), a red banner shows and the user stays logged in | If the move came first, Log in would still see the old user and send them back. A failed log out must not pretend to have worked |
| 17 | `/app/account` is a member page, so it also needs a wedding | Plan 2.2: "every other `/app/...` member page" |

## 2026-12-02 · App shell and Dashboard, part 1 (the shell)

Plan: `docs/plans/dashboard.md`, steps 1 to 12. No new packages.

| # | Decision | Reason |
| --- | --- | --- |
| 1 | A development-only switch: opening `/app?devWedding=on` keeps "on" in `sessionStorage` (this tab only), and `useWedding()` then answers with a fake wedding (Riya and Arjun, owner). `?devWedding=off` turns it off. In a production build `import.meta.env.DEV` is `false`, so the switch and the fake wedding are removed (a test checks it is ignored when `DEV` is false). A neutral grey "Dev data" badge shows at the bottom of the sidebar while it is on | Nobody has a wedding yet, so the planning app could not be opened. The badge is grey (`stone-muted`, `ink-secondary`), not amber (owner's answer) |
| 2 | `useReducedMotion` moved from `features/landing/hooks` to `client/src/lib` | The landing page and the dashboard both use it, and one module should not import another module's files |
| 3 | Below 1024 px the sidebar is hidden. A thin top bar with the logo and a menu button opens it as a panel over the page. Escape, the close button and the backdrop close it | Owner's answer 2 |
| 4 | Log out is a small icon button in the user row (with a label and tooltip), and the temporary "Logged in as" bar is gone from member pages | Owner's answer 3. The design shows no Log out |
| 5 | `AccountBar` ("Logged in as" and Log out) stays on `/app/setup` only | That page has no shell, and a user with no wedding needs a way to log out (owner's answer 5) |
| 6 | The sidebar `<aside>` has the accessible name "Sidebar" | Review fix: two landmarks without names are hard to tell apart |
| 7 | `Menu` also handles Home and End, closes on Tab (focus goes to the button so Tab carries on from there), and gives focus back to its button after an item is chosen | Review fix |

**Known gaps for later (not fixed in part 1):**

- The small-screen menu panel does not trap focus, and does not return focus to the menu button after a link is clicked.
- The small-screen menu panel does not slide out (it moves in and out of view without a smooth slide).
- `getDevWedding` writes to `sessionStorage` while the screen is drawing.
- `RedirectIfLoggedIn` and `RequireNoWedding` read `me.wedding` directly, not through `useWedding()`.
- `Logo` is imported from `features/landing` by the shell and the sidebar.
- A route change does not move focus to the page, and does not set the page title.

## 2026-12-02 · App shell and Dashboard, part 2 (the dashboard)

Plan: `docs/plans/dashboard.md`, steps 13 to 25. No new packages. The data is dummy data until `GET /api/dashboard` is built.

| # | Decision | Reason |
| --- | --- | --- |
| 1 | The `Dashboard` type has extra fields, and API document section 6 was updated to match (owner's answer 1): `wedding.city`; `events.upcoming[].replies` and `needsDetails`; `guests.bySide.*.familiesReplied`; `guests.lastReply`; `invitations.opened` and `nextReminder`; `tasks.todo` and `inProgress` (and `next` items carry `eventName`); `expenses.topCategories`; `vendors.bookedAmount`; `live.total`. The `Task` type from API 13.2 is now in `shared/src/api-types.ts` | The Stitch screen shows all of these |
| 2 | The couple's names use our serif font Fraunces, not Newsreader. Design colours use the existing tokens, no new ones: primary to `burgundy`, secondary to `teal`, "some replied" to `teal-soft`, the "No" segment to `ink-secondary`, the light track to `stone-muted`, the stone box to `stone-frame`, red to `error` | Fraunces is our heading font. Same way as the landing page and the auth screens |
| 3 | Buttons such as "Send to 22 families", "Remind 81 families", "Copy WhatsApp message", "Show QR code", "Add link" and "Add expense" only open their page | Owner's answer 4. The real actions come with their features |
| 4 | Money on the dashboard is shown in full (₹4,20,000), not in the short form (₹4.2L) that PRD EXP-6 mentions | Owner's answer 6. The full amounts fit |
| 5 | Task rows show a status circle (to do, in progress, done), not a tick box. The row opens `/app/tasks` | Owner's answer 7. There is no tasks API yet |
| 6 | `/app?dashState=empty` (also `weddingDay`, `after`, `overBudget`, `loading`, `error`, `normal`) chooses the dummy state, in development only, kept in `sessionStorage`. `loading` never finishes and `error` always fails | Plan section 4. Removed from a production build like the dev switch (the build was searched for `devWedding` and `dashState`) |
| 7 | `buildDummyDashboard(state, now)` takes a `Date`, not a `today` text | "2 hours ago" and the reminder time need more than the date |
| 8 | The setup card is hidden whenever all six steps are done (so also on the wedding day when the website is published), not only after the wedding | PRD 7.4 says it is not shown when all is done. The `after` state has all six done |
| 9 | `expenses.remaining` is 0 when the budget is overspent (money is never negative). The screen works out the overspend as spent minus total and says "₹65,000 over budget" in words and red | CLAUDE.md money rule. PRD EXP-3 |
| 10 | The "N scheduled" count above the event row is the number of upcoming events, not `events.total` | `total` also counts events that are over |
| 11 | The dashboard page is loaded only when `/app` is opened (React Router `lazy`) | Architecture 13.1 |
| 12 | The client tests get stand-ins for `matchMedia` and `IntersectionObserver` (`client/src/test/browserStandIns.ts`). The dashboard tests turn "reduce motion" on so numbers show their final value, and fake only `Date` so "today" is fixed | jsdom has neither feature |

## 2026-12-03 · Wedding setup, stage A (backend)

Plan: `docs/plans/setup.md`, steps 1 to 15. Owner's answers 1 to 10: as recommended. No new packages, no new settings.

| # | Decision | Reason |
| --- | --- | --- |
| 1 | `weddings` has every field of database 4.4 except the `card` object | The card comes with its own feature |
| 2 | `SlugCheck` also returns `websiteUrl`, the address the slug would have (path form until `BASE_DOMAIN` is set) | Owner's answer 2: the screen shows the real address form in development |
| 3 | Address suggestions: drop a trailing `-<number>`, try `-2` to `-20` (shortened to fit 40 characters) in one query, give the first 3 free ones. Only for `taken` | Owner's answer 3, PRD WED-3 |
| 4 | The wedding date must be a real date in the years 2000 to 2099. A past date is still allowed | Owner's answer 8 |
| 5 | `weddingMembers` lives in the `organizers` module, `albums` in the `photos` module. The weddings service reaches them only through their services and passes the transaction session | Owner's answer 7, architecture 5.6 |
| 6 | The General album is stored with the name "General" (`GENERAL_ALBUM_NAME`) | Database 4.15 needs a name |
| 7 | In the create transaction the owner membership is written first, then the wedding, then the album | A user who already has a wedding (two creates at once) fails on the unique `userId` index and gets `ALREADY_HAS_WEDDING`, not a confusing `SLUG_TAKEN` |
| 8 | A server-made slug or photo token that clashes is tried again (3 tries in all). A slug the user chose that clashes gives `SLUG_TAKEN` with suggestions | Database 8 |
| 9 | `validateQuery(schema)` puts the cleaned query string on `req.validQuery` | Express 5 does not allow replacing `req.query` |
| 10 | `initModels()` (`server/src/config/models.ts`) builds every model's indexes at startup, before the server listens, and in the tests | Unique rules must hold from the first request, and the transaction needs its collections to exist |
| 11 | The address check echoes at most 100 characters of the value it was given | A very long value is not sent back whole |
| 12 | `findWeddingForUser` treats a wedding with `deleteRequestedAt` as no wedding | Database 6.2: owners and organizers lose access at once |
| 13 | Server test files each use their own in-memory database (`mmm_test_<worker>`) | The files run at the same time; one file clearing users removed another file's users mid-test |

## 2026-12-03 · Wedding setup, stage B (screens)

Plan: `docs/plans/setup.md`, steps 16 to 26. Owner's answers 1 to 10: as recommended. No new packages, no new settings.
This replaces app shell part 1 decision 5 (`AccountBar` is gone; the setup page has its own top bar).

| # | Decision | Reason |
| --- | --- | --- |
| 1 | The success screen is its own address, `/app/setup/done`, without the app shell. It is **not** behind `RequireWedding` (plan 2.1 said it would be): it checks for a wedding itself (none: back to `/app/setup`; only the development fake wedding: `/app`) | On a successful create the wedding goes into the `['wedding']` cache, the page moves to `/app/setup/done` and waits for the move to finish, and only then is the wedding put into "who is logged in". Updating "who is logged in" first would let `RequireNoWedding` jump to `/app`; moving first into a `RequireWedding` page would bounce back to setup. A test checks `/app` is never shown first (plan risk 1) |
| 2 | Step 2's Continue is disabled until the check says "available", also while checking and when taken (answer 4) | Create rarely fails on the address |
| 3 | The current step and every typed value live only in page memory, no `?step=` and no autosave (answer 6). A reload starts again at step 1 | Answer 6 |
| 4 | Theme names from the PRD with the frames' short lines: Celebration "Bright & playful", Traditional Indian "Warm & rooted", Royal Floral "Soft & elegant". Traditional Indian is chosen at the start (answer 5) | Answer 5 |
| 5 | The theme sketches use each theme's own PRD 7.12 colours (`client/src/themes/*.css`, as `--theme-*` variables). Everything around them uses only our tokens: the chosen card is white with a burgundy border, not the frame's pink tint | A preview must show the theme (PRD THEME-3). The owner asked for no pink or lavender tints in the app itself |
| 6 | Address suggestions are the server's (`-2`, `-3`, `-4`), not the frame's `riya-arjun-2027` or `riya-and-arjun` (answer 3) | Answer 3, PRD WED-3 |
| 7 | The address field shows the real address form from the check answer's `websiteUrl` (path form `localhost:5173/` until `BASE_DOMAIN` is set). Until the first answer arrives (at most about half a second) it shows this site's own address in path form | Answer 2. There is no other way to know the form before the first check |
| 8 | A value that clearly cannot be an address is judged on the screen and not sent: a reserved word shows "can't be used", anything else that fails `isValidSlug` shows the "Use 3 to 40..." rule | Plan 2.4. Same rules as the server (`shared/src/slug.ts`) |
| 9 | Date field: the browser's own date picker, which draws its own calendar icon on the right (so we add none). City has the pin on the right, as in the frames. Names have no icon | The frames put icons on the right, and a second calendar icon would sit on top of the browser's |
| 10 | New `notice` tone on `Alert` (grey, info icon). `TextField`: the icon is optional, and new `hint` (grey line under), `prefix` and `suffix` (grey text inside the box, the box draws the border) | Plan step 19 |
| 11 | `DarkPanel` (gradient, glows, logo) moved out of `BrandPanel` into `client/src/components`, and `LegalLinks` too (the setup screens show a dot between the two links). Log in and Sign up look exactly as before | Both screens use the same frame (plan 2.2) |
| 12 | `initialsOf` moved to `client/src/lib/format.ts`; new `weddingCountdown(date)` there gives days left and `before` / `today` / `after` in India time | Used by the glance card, the success screen and the dashboard header |
| 13 | `AccountBar` and the `account` option of `PlaceholderPage` are deleted, and so are the `auth.account.*` texts. The setup top bar has only the round initials and a "Log out" text button | Plan 2.1. The owner asked for no "Logged in as" |
| 14 | Validation messages that name a limit (`Use at most {{nameMax}} characters`, the slug rule, the date years) take the numbers from `shared/src/constants.ts` when shown | Limits are never written twice |
| 15 | Dashboard header: `useDashboard()` reads `GET /api/wedding` when "who is logged in" has a real wedding and puts the names, date, city and the days left (worked out on the client) into the dummy answer; the dashboard waits for both. With the development fake wedding nothing changes (answer 10) | Delete this merge when `GET /api/dashboard` is built |
| 16 | Not built from the frames (invented text): "256-bit Secure Workspace", "bank-grade", "Workspace #", "Executive ...", "Curated for executive celebration planning", "Production ...", "Draft autosaves", "33% Completed", "Final setup", the "Draft" pill, "Need help?", "Logged in as" | Plan section 1 |
| 17 | The glance card shows the address from step 2 on, once the first check answer has told us its form, struck through while it is taken | Answer 2 |
| 18 | On "Copy", a browser that refuses the clipboard gets the address selected instead | Plan 2.6 |
| 19 | When a step changes, keyboard focus moves to the new step's heading | Keyboard and screen reader users know where they are |
| 20 | The setup flow test lets the address check answer through a promise the test controls instead of fake timers, to show "checking" before "available" | Same check as the plan's, without fake timers fighting React Query's own timers |

## 2026-12-03 · Events, stage A (backend)

Plan: `docs/plans/events.md`, steps 1 to 14. Owner's answers 1 to 11: as recommended, plus the owner's changes 1 to 4 (draft 2).
No new packages, no new settings.

| # | Decision | Reason |
| --- | --- | --- |
| 1 | `DELETE /api/events/:id` answers **204** when no event of the caller's wedding has that id: already deleted, never existed, **or another wedding's event**. Nothing is deleted then. This differs from the CLAUDE.md rule "another wedding's record answers 404" (`GET`, `PATCH`, `PUT .../schedule` and duplicate still answer 404). Every query still includes `weddingId` | Owner's change 1. Deleting is safe to repeat (API 2.8), and the answer is the same for every id, so it tells nobody whether the id exists elsewhere |
| 2 | Creating, duplicating, renaming and deleting an event, and the Mithila template, each run in one transaction (event and album together). Database 8 lists only wedding create and family delete | Answer 1: no event without its album, no album without its event |
| 3 | The `weddingId + templateKey` index is **unique** (only when `templateKey` exists). Database 4.7 has a plain index | Answer 11: the same template event can never be added twice |
| 4 | Template run twice at the same moment: the unique index makes the slower transaction fail with a duplicate key error, which rolls it back. The service then reads the keys that now exist, skips them and tries again (3 tries in all) | Owner's change 2. A test forces the clash and checks one Haldi and no leftover album |
| 5 | The template is all or nothing at the limit: if the events still to add do not all fit under 30, nothing is added (`LIMIT_REACHED`, `details: { resource: 'events', limit: 30 }`) | Answer 5 |
| 6 | Schedule items are always kept in time order; items with the same time keep the order they were sent in. There is no manual reorder (PRD EVT-2 says "reorder"). `PUT .../schedule` gives every item a new `_id` | Answer 2. Database 4.7 and API 8 keep the schedule in time order |
| 7 | The end time must be after the start time on the same day; an event that ends after midnight is refused | Answer 3 |
| 8 | Member routes use a new `requireWedding` middleware: a logged-in user with no wedding gets `403 NOT_ALLOWED` | The documents do not say. A user with no wedding has no role in any wedding |
| 9 | A malformed `:id` answers `400 BAD_REQUEST` (new `validateParams`), not `VALIDATION_ERROR` | API 3.2: "a malformed path value" |
| 10 | `counts` is in every `Event` answer and is always 0 until the guests feature exists (`countsFor` in the events service). The later clean-up steps of an event delete (invitations and family summaries, vendors, card, tasks, expenses, live streams, moving photos to General) are TODO comments in `deleteEvent` and `removeEventAlbum`, in database 6.1 order | Answer 7. There are no invitations or photos yet |
| 11 | The events list is sorted by date, start time, then the order the events were added (`_id`), not by name | The 11 template events share a date and time, and keep the template's order |
| 12 | `needsDetails` becomes false when a `PATCH` sends `date`, `startTime` or `venueName` (also when the venue is cleared with `null`) | API 8: "saving date, time or venue" |
| 13 | Two meanings of empty: in a create, `null` or empty text means "not set"; in a `PATCH`, it means "clear the field" (`$unset`). Required fields cannot be `null` | API 2.4 |
| 14 | A map link must start with `http://` or `https://`, have a host with a dot, and be at most 500 characters (`maps.app.goo.gl` short links pass) | PRD 7.5, database 4.7 |
| 15 | Event dates use the same years as the wedding date (2000 to 2099), and reuse the `validation.weddingDateOutOfRange` text, which names only the years | Same typing-slip check as setup (answer 8 there) |
| 16 | Two creates at the very same moment with 29 events could make 31 (the count is checked before saving). Accepted | Database 6.3: the service enforces counts; very unlikely at our size |
| 17 | Built from the P1/P2 list: adding the template to existing events, duplicate ("Haldi (copy)", name cut to fit 60 characters, no `templateKey`, `needsDetails` copied, its own album) and the dress code field. Not built: the 12-month warning | Answer 6 |
| 18 | `DATE_ONLY_PATTERN`, `TIME_PATTERN`, the `EVENT` limits and `EVENT_COPY_SUFFIX` live in `shared/src/constants.ts`; the weddings model now uses the shared date pattern. The text helpers (`optionalText`, `clearableText`, `requiredText`, `isRealDate`, `dateInYearsSchema`) moved from `wedding.ts` to `shared/src/schemas/text.ts`, with the same behaviour | Events and weddings share them |
| 19 | New validation keys, whose English text is added with the screens (stage B1): `eventNameRequired`, `eventNameTooLong`, `eventDateRequired`, `startTimeRequired`, `timeInvalid`, `endTimeBeforeStart`, `venueNameTooLong`, `addressTooLong`, `mapLinkInvalid`, `descriptionTooLong`, `dressCodeTooLong`, `scheduleTimeRequired`, `scheduleTitleRequired`, `scheduleTitleTooLong`, `scheduleNoteTooLong`, `scheduleTooMany`, `scheduleInvalid` | All visible text lives in `translation.json` |
| 20 | `EventInput` and `UpdateEventInput` are written out as types in `api-types.ts`, not taken from the schemas | The schemas use preprocessing, whose input type is `unknown` |

## 2026-12-05 · Events, stage B1 (events list, add panel, template)

Plan: `docs/plans/events.md`, steps 15 to 19a. No new packages, no backend or shared changes.

| # | Decision | Reason |
| --- | --- | --- |
| 1 | B1 builds only what its screens use: `api.ts` has list, create, update and the template; the hooks are `useEvents`, `useSaveEvent` (create or update) and `useApplyTemplate`; `format.ts` gets `formatTimeRange`. `getEvent`, schedule, delete, duplicate, `useEvent`, `formatWeekday`, `durationParts` and `ConfirmDialog` come with B2, where they are used | Owner's instruction: do not build B2. Nothing unused is shipped |
| 2 | The add panel only adds. `eventForm.ts` already has `eventToValues` and `changedFields` (the edit diff, tested), and `useSaveEvent` can update, so B2 only adds the "Edit event" mode and the "Usually held at" pill | Plan 19a |
| 3 | `SidePanel` is built on the browser's `<dialog>` (focus stays inside, Escape, focus goes back to the button that opened it). The dialog fills the screen and draws its own backdrop, so the backdrop can fade and the panel slide (200 ms); with "reduce motion" both happen at once. The panel stays on the page while it slides out, then the page removes it, and a new panel (empty form) is made on each open | Plan 2.7. The browser's own `::backdrop` cannot fade out |
| 4 | Fields marked `data-autofocus` get focus when the panel opens (the Name field) | React's `autoFocus` runs before the dialog is open, so it does nothing |
| 5 | While saving, the fields are read-only with the grey look (not `disabled`), and Cancel, close, Escape and the backdrop do nothing | Same as auth stage B part 1 decision 5: a disabled field's value is dropped by the form library |
| 6 | Before the shared schema checks the form, blank fields are left out (`withoutBlanks`). The messages are the same | With an **empty** name or date the shared schema stops before the end-time check (a **missing** one does not), so "End time must be after the start time" only showed after a second Save. Leaving blanks out shows all four "Field errors" messages at once, with no shared or server change |
| 7 | Validation messages that name a limit (`Use at most {{eventNameMax}} characters` and the others) take the numbers from `shared/src/constants.ts` (`EVENT_VALIDATION_VALUES`). `timeInvalid` reads "Choose a real time" | Same as setup stage B decision 14. The plan gives no text for a malformed time |
| 8 | The template's answers: events added → screen-reader-only "11 events added"; none added → grey "All Mithila events are already in your list."; `LIMIT_REACHED` → grey "would pass the limit" notice; any other failure → red "Something went wrong on our side. Please try again." The notices sit in a `role="status"` area that is always on the page | Plan 2.2. The plan does not say what a failed template shows |
| 9 | The page column is 1120 px wide (left-aligned in the shell, like the dashboard) | Plan 2.2 and the "Just added from template" frame |
| 10 | Loading, error and empty states live in one file, `EventsStates.tsx` (`EventsSkeleton`, `LoadErrorCard`, `EventsEmpty`); `LoadErrorCard` will be reused by the detail page | Small components that always change together |
| 11 | The couple banner shows a grey block while the wedding loads, and nothing if it cannot be read | The rest of the page still works without it |
| 12 | Event cards: hover and keyboard focus lift the card 2 px, add a bigger shadow and a burgundy border, and slide the arrow 2 px right (150 ms, `motion-safe:` only). The whole card is one link to `/app/events/:id`, which still shows its placeholder until B2 | Plan 2.7 |
| 13 | Text placeholders follow the plan, not the frames: "e.g. Sangeet" (frame: "e.g. Sangeet Night"), "Street, area, city" (frame: "Street address, city"), "Notes for guests or organizers" (frame: "...or coordinators..."); "No venue yet" instead of "Venue TBD" | The plan decides the content |

## 2026-12-05 · Events, stage B2 (event detail, schedule, delete, duplicate, dashboard)

Plan: `docs/plans/events.md`, steps 20 to 24. No new packages, no backend or shared changes.

| # | Decision | Reason |
| --- | --- | --- |
| 1 | `DASHBOARD_QUERY_KEY` moved to `features/dashboard/queryKey.ts`, and `useEvents` takes `{ enabled }` | The dashboard hook now reads the events and the events hooks clear the dashboard; with the key in its own file the two hook files do not import each other |
| 2 | Edit compares the form with the event **as it was when the panel opened**, and sends only what changed. Nothing changed closes the panel without asking the server | The page refreshes every 30 seconds; comparing with the newest event could send back a value someone else just changed |
| 3 | Edit answered `NOT_FOUND`: the panel closes, the event is read again, and the page shows "Event not found". The same for a schedule save or Duplicate that answers `NOT_FOUND` | Plan 2.3 |
| 4 | After Delete the page first moves to `/app/events` and waits for the move, then drops the event from the cache and refreshes the list and dashboard. A failed delete keeps the dialog open with the red "Something went wrong" line | Refreshing first asks for the deleted event while its page is open, so "Event not found" would flash. The plan does not say what a failed delete shows |
| 5 | Duplicate is the third white button in the hero (answer 6). After it, the copy's page opens ("Haldi (copy)"). `LIMIT_REACHED` shows a red line "You can add up to 30 events. Remove an event to duplicate this one."; other failures the usual red line. The button is not disabled at 30 events | The plan does not say where Duplicate leads; the copy is usually edited next. The detail page does not read the whole list, so the server's answer decides |
| 6 | Schedule rows are white cards on the 2 px burgundy line, each with a burgundy dot, not the frames' tinted rows. The inline item form is a white card with the 3 px burgundy top border (like the info cards), not the frames' beige box | Owner's instruction for B2: no grey or lavender flat cards |
| 7 | Hover and keyboard focus: info cards get a burgundy border, a bigger shadow and a 2 px lift (as the hovered Venue card in the frame); schedule rows get the border and shadow, and their dot grows a little, but the row does not move (plan 2.7). No movement with "reduce motion" | Plan 2.7 and the owner's instruction |
| 8 | Info cards: Venue is wider (`1fr 1fr 1.6fr 1fr` on desktop; on tablet it takes a full row), "Open map" sits on its own line at the bottom of the card, with hidden text "(opens in a new tab)". Without a venue name the card says "No venue yet" and still shows the address and map link if set | Frame "Schedule filled" and the owner's instruction |
| 9 | Duration under the time: "3 hours", "1 hour 45 minutes", "40 minutes" | The plan gives only "3 hours" |
| 10 | The "N items" pill and the header's **Add item** show only when there are items (frame "Schedule empty" has neither; its card has its own **Add item**). **Add item** is disabled while the add form is open, and at 30 items with the grey line | Frames and plan 2.4 |
| 11 | The item form: the Time field gets focus when it opens, Escape cancels it. The row buttons are named "Edit item: Lunch" and "Delete item: Lunch" | Each button has its own name for screen readers |
| 12 | If the item being edited disappears in a refresh (someone else saved the schedule, which gives every item a new id), the form stays open above the list and saving it adds the item | Nothing typed is thrown away without a word |
| 13 | `NOT_FOUND` and `BAD_REQUEST` are not asked again (the "not found" page shows at once). A failed 30-second refresh keeps the event that is already shown | Only a real "not found" should replace the page |
| 14 | Dashboard with a real wedding: it waits for the events as well, and shows its error card if they cannot be read the first time. A failed later refresh keeps the events shown | Same as the header (setup stage B decision 15) |
| 15 | New `ConfirmDialog` (`client/src/components`): centred `<dialog>`, fades and grows from 95% in 150 ms (at once with "reduce motion"), **Cancel** gets focus first, the red button shows a spinner while it works | Plan 2.7 and PRD GEN-4: Enter never deletes by accident |
| 16 | The hero's name uses the display font (Fraunces); the frames mix Inter and a serif. The hero buttons are 40 px with a white keyboard outline | Plan 2.4 and 2.7 |
| 17 | The detail page's load error reuses the list's card as it is ("Could not load events") | Plan 2.4: "the same error card as the list" |

## 2026-12-13 · Events, final design (plain list header, new detail layout)

Plan: `docs/plans/events.md`. Screens only: no new packages, no backend, shared or settings changes, no change to the content security policy.

| # | Decision | Reason |
| --- | --- | --- |
| 1 | The burgundy couple banner is **removed** from the events list, with `WeddingBanner` and its `events.banner.*` texts. The page starts with a plain header on the stone background: "Events", "Every ceremony, in date order." and the two buttons. This replaces plan question 8 (and B1 decision 11) | Owner's decision for the final design. The list no longer reads the wedding |
| 2 | **New detail layout**, replacing the gradient hero and the four info cards (B2 decisions 6 (info cards part), 7, 8 and 16). A white header card with a 3 px burgundy top border only: name (display font), description in grey, **Edit**, **Duplicate** and **Delete** (red text) on the right, then chips: date with the weekday ("Thursday, 25 February 2027"), time with how long ("10:00 AM – 1:00 PM · 3 hours"; only the start time without an end time), dress code (only when set), and the "Needs date and venue" pill when it applies. Below, two columns from 1024 px: the Schedule card (left) and one Venue card (right, 360 px wide, 3 px burgundy top border). Both are grid items, so they end at the same height. Below 1024 px they stack | Owner's instruction. The Schedule card, its rows, form, delete dialog and "Event not found" are unchanged |
| 3 | The **Duplicate** button stays in the header card next to Edit and Delete, styled like Edit | The owner's list names Edit and Delete only, but Duplicate was approved (plan answer 6) and built; removing it was not asked for. Say so if it should go |
| 4 | The Venue card shows a **map-style picture drawn with our own SVG** (`MapPicture.tsx`): soft blocks and streets in the stone colours, a small park and a burgundy pin. It is only a picture (hidden from screen readers, no text in it), not a real map. No map service and no external image | Owner's instruction: nothing from outside the app, so the content security policy stays as it is |
| 5 | **"Open in Google Maps"** is a full-width outlined link that opens a new tab (`target="_blank"`, `rel="noopener noreferrer"`). The link comes from `venueMapLink` in this order: the saved map link; else, when there is an address, the standard search link `https://www.google.com/maps/search/?api=1&query=` plus the encoded venue name and address (no API key); else no button. A saved link that does not start with `http://` or `https://` is ignored (the shared schema already refuses it; checked again on the screen). A venue name with no address and no saved link shows the name and no button (the owner's rule asks for an address) | Owner's instruction |
| 6 | With no venue name, no address and no map link, the Venue card shows a stone panel with a pin and "No venue yet", and no button | Owner's instruction. "No venue yet" is the plan's text (plan section 1) |
| 7 | Hover and keyboard focus: the Venue card gets a burgundy border, a bigger shadow and a 2 px lift; the schedule rows get the burgundy border and shadow but do not move (plan 2.7); the header and Schedule cards do not react, because buttons and forms sit inside them. Nothing moves with "reduce motion". Edit and Delete icons in the rows turn burgundy and red on hover | Plan 2.7 and the owner's instruction |
| 8 | Texts: `events.detail.openMap` is now "Open in Google Maps". The keys `detailsLabel`, `date` and `time` are gone; new keys `chipsLabel`, `dateChip`, `timeChip` and `dressCodeChip`. The duration text moved to `duration.ts` (`useDurationText`); `heroButton` in `styles.ts` is replaced by `headerButton`, `headerDangerButton` and `outlineLinkButton` | The new layout |
| 9 | The Stitch project "Make My Merriage" still holds the earlier design for "Event detail - ..." (gradient hero, four info cards) and the list frames; the new header card and Venue card are not in it. The detail screens were built from the owner's written description | The frames could not be followed for this change |
| 10 | **Planned next step, not built: a real embedded Google map** in the Venue card. It will need a Google Maps API key, a new setting read only in `server/src/config/env.ts`, and a change to the content security policy (a `frame-src` / `img-src` entry for Google). None of these are part of this step | Owner's instruction: mention it only |
| 11 | The plan's status line (`docs/plans/events.md`) now says the screens follow the final design: no couple banner and the new detail layout | Keeps the plan true |

## 2026-12-13 · Events, the real Google map in the Venue card

Replaces "Events, final design" decision 10 (the planned next step). No new packages. Backend changes: one setting, one frame rule in the content security policy and one small endpoint, all approved by the owner.

| # | Decision | Reason |
| --- | --- | --- |
| 1 | New optional setting **`GOOGLE_MAPS_EMBED_KEY`**, read only in `server/src/config/env.ts`, listed (name only) in `.env.example`. Empty means no map. Only letters, numbers, `-` and `_` are accepted, so a pasted quote or space stops the server at startup with a message that never repeats the value. It is not in the settings table of architecture document 17.3 (the document is not edited) | Owner's approval. Google keys use only those characters |
| 2 | Content security policy: `frame-src 'none'` became **`frame-src https://www.google.com`**. Nothing else changed: `img-src`, `connect-src`, `script-src` and the rest stay as they were, `frame-ancestors` stays `'none'` (nobody can frame our pages), and there is no wildcard. A test checks all of this. It applies to the production server; in development Vite serves the page and sends no policy | Owner's approval. The Maps Embed frame is the only thing that needs it |
| 3 | New endpoint **`GET /api/config`** → `{ googleMapsEmbedKey: string \| null }` (`AppConfig` in `shared/src/api-types.ts`, handler in `server/src/system/config.ts`). **It is not listed in the API document** (not edited). Logged-in users only (`401 NOT_LOGGED_IN` otherwise), `Cache-Control: no-store` like all of `/api` | Owner's approval. The server stays the only place that reads settings, and the key can change on Render without a new build. The `VITE_` alternative would have needed a second reader of `.env` |
| 4 | The client asks for the config once (`useAppConfig`, key `['config']`, never stale, not read again on tab focus) and keeps it until log out: `useLogout` clears the whole cache, so the next login asks again. If the call fails, the card behaves as if there were no key | Owner's instruction |
| 5 | The Venue card shows the **Google Maps Embed API in an iframe, place mode** (`https://www.google.com/maps/embed/v1/place?key=…&q=…`) when there is a key **and** a venue name or an address. `q` is the venue name and address, and both `q` and the key are URL-encoded (`embedMap.ts`, tested). The frame has a title ("Map of …") for screen readers, `loading="lazy"` and the same fixed height as the picture (176 px). Zoom and drag work | Owner's instruction |
| 6 | The iframe has `referrerPolicy="strict-origin-when-cross-origin"`. The server sends `Referrer-Policy: no-referrer` (helmet's default), and without a referrer Google would refuse a key restricted by website. This way Google gets only our site address, not the page path (which holds the event id) | The key restriction needs the origin; nothing wider is sent |
| 7 | **Fallback:** with no key, or no venue name and no address, the card shows only the map-style picture. With a key, the picture sits behind the frame and the frame is **invisible until it has loaded**; it is **never removed**, so a slow connection still gets the map when it arrives. There is no time limit (the earlier 10-second `TIMING.mapFrameLoadMs` was removed). **"Open in Google Maps"** now follows the same rule as the embedded map: the saved link, else a search link made from the venue name and address, so a venue name alone also gets the button. Limit: an iframe gives a page no error event, and a bad key, a blocked frame or no connection shows Google's or the browser's own message inside the frame; the page cannot see that, so the picture does not replace it | A page can only see whether the frame loaded. Changed after review: the owner approved the fix list |
| 8 | **The key is never logged or printed.** `pino` redacts `googleMapsEmbedKey` and `GOOGLE_MAPS_EMBED_KEY`; the request logger writes paths without query strings; the startup message never repeats a value; the tests use a made-up key (`TEST_ONLY_not_a_real_key`, `FAKE_key-123`) and never read `.env`. The key is **public by design**: a logged-in user can see it in the browser's network tab, so it must be restricted in Google Cloud to the "Maps Embed API" only and to our website addresses (HTTP referrers) | Owner's instruction. Google's own advice for Embed keys |
| 9 | **Privacy note (Google and IP addresses).** When the map shows, the browser contacts `www.google.com`. Google then receives the person's **IP address** and browser details (and may set its own cookies), and learns which place was searched. It happens only for logged-in planners on the event page, and only when a key is set; guest pages do not show this card and are not affected. The privacy page (not written yet, the footer link is `#`) must say that the map is provided by Google Maps | Honest disclosure of a third party |
| 10 | The text of the venue and address as one line (`venueText`) is shared by the map frame and the "Open in Google Maps" search link. `events.detail.mapTitle` is the only new text | One place for the same rule |

## 2026-12-13 · Events, grid of cards, journey strip, card menu and the 5-event Mithila template

Plan: `docs/plans/events.md`. Screens and the template only. No new packages, no endpoints, no settings. The one shared change is the template (owner approved it); the PRD (section 10) is not edited.

| # | Decision | Reason |
| --- | --- | --- |
| 1 | The events list is a **grid of cards** in date order, replacing the timeline (a heading with a dot for each date, then a row for each event). 3 columns on a wide screen, 2 on a tablet, 1 on a phone. The columns follow **the width of the list block** (2 from 480 px, 3 from 720 px), not the window, because the left menu takes 256 px of a desktop window: with window breakpoints a 1024 px window would give 3 columns about 220 px wide. `EventsTimeline.tsx` is deleted | Owner's instruction: 3, 2 and 1 columns. Measuring the block keeps the cards wide enough |
| 2 | **Card:** a burgundy gradient top with the day number, month and weekday (hidden from screen readers; the link's name is the event name) and a teal chip "in 4 days" ("Today" on the day itself); then the name, the time range, the venue or "No venue yet", "Needs details" as a small burgundy dot with grey text (no pill), a schedule preview and a footer "N schedule items" with a chevron. The preview shows up to 3 items (`EVENT.schedulePreviewCount` in `shared/src/constants.ts`) with time and title, then "+N more", or "No schedule yet". The detail page keeps its own "Needs date and venue" pill | Owner's instruction. The two texts differ on purpose: the card is short, the pill on the detail page is the plan's text |
| 3 | **Past event:** its date is before today in India time (an event today is still coming). It gets a grey top, a "Done" chip instead of the countdown and lighter text. It is decided by the date only, not by the end time | Owner's instruction. The plan has no rule for "done"; the date is the simplest |
| 4 | **One link per card.** The event name is the link, and its `::after` covers the whole card, so the whole card opens the event. The "..." menu is a separate button above it (`z-index`), not inside the link, because a button inside a link is not valid HTML and would open the page when pressed. An open menu raises its card so the menu is not hidden by the cards below | Owner's instruction: one link, and the menu button must still work |
| 5 | **Hover and focus:** the card lifts 2 px, gets a burgundy border and a bigger shadow, the schedule area turns stone and the chevron moves 4 px. Keyboard focus on the link does the same, with a 2 px burgundy outline around the card. With "reduce motion" nothing moves; only the colours and the shadow change | Owner's instruction and plan 2.7 |
| 6 | **Journey strip** above the grid replaces the three summary tiles and the "N events need a date and venue" notice. The list code had no tiles or notice left to remove; the strip's chip "N need details" now carries that message (it counts events, not dates). One dot for each date (events on one date share a dot), the gap in days between dots, "N days to go" for the first date that has not passed ("The next event is today" on the day), past dots grey, the next dot filled burgundy and later dots outlined. On a narrow screen the strip scrolls sideways | Owner's instruction |
| 7 | Choosing a date in the strip scrolls to the first card of that date and highlights every card of that date with a burgundy ring for 1.8 seconds. With "reduce motion" the scroll is instant | Owner's instruction. The 1.8 s is a local constant in `EventsGrid.tsx` |
| 8 | The **Add card** ends the grid: dashed border, a plus in a circle, "Add event". It opens the same Add event panel and is hidden at 30 events, where the grey limit notice and the disabled header buttons stay as before | Owner's instruction |
| 9 | **Card menu** ("..." with the name "Actions for Haldi"): **Edit**, **Duplicate**, **Delete**. The shared `Menu` component, which only held links, now also takes action items (`onSelect`, a button with `role="menuitem"`, optional red `tone`) and a `buttonLabel`. It still works with the keyboard (Enter opens, arrows, Home, End, Escape, Tab). **Edit** opens the existing edit panel (if the event was deleted meanwhile, the list is read again). **Delete** opens the existing confirm dialog; on success the dialog closes and the events and dashboard are read again. **Duplicate** uses the same hook as the detail page, so after it succeeds **the copy's page opens**, as it does from the detail page; at 30 events a red line says so | Owner's instruction. The owner did not say where Duplicate leads; the detail page's behaviour was reused. Say so if the list should stay on the list |
| 10 | The loading skeleton is **6 pulsing cards** in the card's shape (no strip) | Owner's instruction |
| 11 | **Mithila template: 5 events instead of 11.** Sagun and Tilak (`mithila.v2.sagunTilak`, groom's side), Matkor (`mithila.v2.matkor`, both), Haldi and Mehndi (`mithila.v2.haldiMehndi`, both), Wedding day (`mithila.v2.weddingDay`, bride's side) and Reception (`mithila.v2.reception`, groom's side). The wedding day's description lists Baraat and Dwar Puja, Varmala (Jaimala), Vivah (Pheras) with Sindoor Daan, Kohbar and Vidai. Every rule stays: the wedding date, 10:00, `needsDetails: true`, the "usually held at" hint, an empty schedule. **This differs from PRD section 10 (11 events); the PRD is not edited** | Owner approved. Families plan these steps together |
| 12 | **Old events keep their old keys** (`mithila.haldi` and the rest). The new keys are all new, so nothing is renamed or removed. Two results: a wedding that already has the 11 events and presses "Add Mithila events" gets the 5 new ones **next to** the old ones (the old keys are not in the template any more); and the edit panel still shows "Usually held at" for old events, because `usuallyHeldAtFor` in `shared/src/templates/mithila.ts` keeps the old keys' hints | Owner's instruction. Without the lookup the old events would lose their hint |
| 13 | New texts `events.card.*` and `events.journey.*`; `events.list.needsDetails` stays for the detail page. Tests changed from 11 to 5 (server template tests and the list test; the shared schema test uses a new key) and a server test checks that old-key events do not block the new ones. The plan's text still says 11 in places (2.2, section 8 and the tests list); its status line now points here | The plan is history; the status line is what to trust |
| 14 | The Stitch frames "Events - Filled", "Just added from template", "Limit reached" and "Loading" show only the page header, with no grid, strip or cards (they still hold the earlier design). The cards, strip and Add card were built from the owner's written description | The frames could not be followed for this change |
| 15 | **Known and accepted:** a wedding that already has the 11 old events and presses "Add Mithila events" gets the 5 new ones next to them (Matkor, Haldi and Mehndi, Sagun and Tilak and Reception twice), and 5 more of the 30-event limit is used. Old keys are not treated as the new keys. This is the result of rows 11 and 12 | Only development data has the old events, so no fix is built. If real weddings ever have them, treat an old key as the new key, or hide the template button |
| 16 | The event card's venue line shows the venue name, else the address, else **"Map link added"** (new text `events.card.mapLinkOnly`, for an event with only a map link), else "No venue yet" only when `hasVenue` is false | Fix after review: the card said "No venue yet" for an event whose detail page showed a venue. "Map link added" is a text the owner did not give; say so if another wording is wanted |
