# Make My Marriage

A web app for planning an Indian wedding: events, guest families, invitations, RSVPs, tasks, expenses, vendors, photos and a private themed page for every guest family.

Status: **early build**. Done so far: the landing page, and sign up, log in and log out on the server (the screens for them come next). Read [docs/README.md](docs/README.md) first.

## Requirements

- Node.js 24 (see `.nvmrc`). Check with `node --version`.
- npm (comes with Node).
- A MongoDB database: a free MongoDB Atlas cluster, or MongoDB installed on your computer.

## Install

```bash
npm install
```

## Settings

1. Copy `.env.example` to `.env` in the project root.
2. Fill in these three settings. The server does not start without them:

   | Setting          | What to put                                                                                                        |
   | ---------------- | ------------------------------------------------------------------------------------------------------------------ |
   | `MONGODB_URI`    | Your database address, for example `mongodb://localhost:27017/mmm_dev`, or your Atlas address ending in `/mmm_dev` |
   | `SESSION_SECRET` | A long random text (at least 32 characters). Make one with the command below and paste it in                       |
   | `BASE_URL`       | `http://localhost:5173` (the address you open in the browser during development)                                   |

   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
   ```

3. Leave the other values empty for now. They are needed only when their features are built.

Example `.env`:

```
MONGODB_URI=mongodb://localhost:27017/mmm_dev
SESSION_SECRET=paste-the-random-text-from-the-command-here
BASE_URL=http://localhost:5173
```

`.env` is ignored by git. Never commit it, and never paste secrets into chats.

## Run in development

```bash
npm run dev
```

- App: http://localhost:5173 (Vite, reloads on save)
- API server: http://localhost:3000 (restarts on save). Vite forwards `/api` and `/health` to it.
- Health check: http://localhost:5173/health should show `{"status":"ok","db":"ok",...}`

If a setting is missing, the server stops and lists what to fix.

## Run like production

```bash
npm run build
npm start
```

Set `NODE_ENV=production` in `.env` first. The server then serves the built app on http://localhost:3000.

## All commands

| Command             | What it does                                                |
| ------------------- | ----------------------------------------------------------- |
| `npm run dev`       | Starts the server and the app together                      |
| `npm run build`     | Builds shared, then the server, then the client             |
| `npm start`         | Runs the built server (`server/dist/server.js`)             |
| `npm test`          | Unit and API tests (Vitest, with an in-memory MongoDB)      |
| `npm run e2e`       | Browser tests (not set up yet)                              |
| `npm run lint`      | ESLint                                                      |
| `npm run typecheck` | TypeScript checks in every workspace                        |
| `npm run format`    | Formats the code with Prettier (`format:check` only checks) |

The first `npm test` may take a minute while it downloads a MongoDB binary for the tests.

## Folders

| Folder     | Contents                                                                     |
| ---------- | ---------------------------------------------------------------------------- |
| `client/`  | React app (Vite, Tailwind, React Router, TanStack Query, react-i18next)      |
| `server/`  | Express API (Mongoose, Zod, pino). One folder per module in `src/modules`    |
| `shared/`  | Constants, types, error codes, Zod schemas and helpers used by both          |
| `docs/`    | The product, architecture, database and API documents, plus the decision log |
| `.github/` | CI workflow                                                                  |
