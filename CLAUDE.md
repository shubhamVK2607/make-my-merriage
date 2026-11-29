# CLAUDE.md

## Project

Make My Marriage: a web app for planning Indian weddings (Version 1 starts with the Mithila template).
Owners and organizers log in to plan. Guests use a private link with no login. It is a monolith: one
Express + TypeScript server serves the API and the React (Vite) build. Data lives in MongoDB (Mongoose).
The owner is a frontend developer learning backend. AI writes most of the code.

## Documents (source of truth)

- `docs/01-prd.md`: what the product does
- `docs/02-architecture.md`: stack, folders, layers, security, hosting
- `docs/03-database.md`: collections, fields, indexes
- `docs/04-api.md`: endpoints, shared types, error codes
- `docs/decisions.md`: every deviation from the documents. Add a row for each new one.

Priority: if documents disagree, the later one wins where it says it refines an earlier one.
Otherwise stop and ask. Never edit the four documents without asking.

## Commands

- `npm run dev`: server (:3000) and client (:5173) together. Needs `.env` with `MONGODB_URI`
- `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`, `npm run format`
- Node 24 and npm only. Run all four checks before saying work is done.

## Folder rules

- `shared/src`: constants, error codes, API types, Zod schemas (`schemas/`), templates, helpers. Used by both sides.
- `server/src/modules/<module>/`: `<module>.routes.ts`, `.controller.ts`, `.service.ts`, `.model.ts`, plus tests.
- `server/src/config` (env, db), `lib` (logger, errors), `middleware`, `jobs`, `system`.
- `client/src`: `routes/`, `features/<module>/` (components, hooks, `api.ts`), `guest/`, `components/`,
  `themes/`, `locales/en/`, `lib/`.
- Modules call each other only through services, never through another module's model.

## Conventions

- TypeScript strict everywhere. ESM, so server and shared relative imports end in `.js`.
- Validate every input with a shared Zod schema from `shared/src/schemas`. Unknown fields are removed.
- Layers: route (URL and middleware only), controller (reads the request, calls one service, responds),
  service (business rules, no HTTP), model (schema and database). Controllers never catch errors.
- Every query includes `weddingId`, which comes from the login or the token, never from the body or URL.
  Another wedding's record answers 404.
- Dates are stored as `YYYY-MM-DD` text, times as `HH:mm`. Date-times are UTC `Date`. Screens show India time.
- Money is a number in rupees, at most 2 decimals, never negative.
- Errors: throw `AppError(code, message)` using only codes from API document section 3
  (`shared/src/errors.ts`). The client acts on `code`, never `message`.
- Options and limits come from `shared/src/constants.ts`. Never hard-code them.
- All visible text goes in `client/src/locales/en/translation.json`.
- No secrets in code. Settings are read only in `server/src/config/env.ts`. `.env` is never committed.

## How to work with the owner

- Explain things in simple words and keep answers short.
- Plan before any big change and wait for approval. Work in small steps.
- Ask before adding any dependency.
- Never build features that were not asked for. Do not commit or push unless asked.
- Explain each command before running it. Report test and build results honestly, including failures.
