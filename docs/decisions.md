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
