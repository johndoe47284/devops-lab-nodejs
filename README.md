# DevOps Lab – Student Project (Node.js + Jira/GitHub + CI/CD)

![CI](https://github.com/johndoe47284/devops-lab-nodejs/actions/workflows/ci.yml/badge.svg)

This repository is a **teaching template** for a 4-student DevOps mini-project.
It demonstrates a realistic workflow: **PLAN (Jira) → CODE (Git/VS Code) → BUILD/TEST (GitHub Actions) → REVIEW (PRs) → DEPLOY (optional)**.

> **What you get here**
> - Minimal **Express** API with auto-mounted routes
> - **Vitest + Supertest** for integration & unit tests
> - Coverage thresholds enforced in CI
> - **GitHub Actions** workflow for lint + tests + coverage artifact
> - Clear file layout for a team of 4

---

## Quickstart

```bash
npm ci
npm run dev:all      # everything at once: MongoDB + API (:3000) + React app (:5173), Ctrl+C stops all
```

Or step by step:

```bash
cp .env.example .env # MongoDB settings (see "MongoDB" below)
npm run db:dev       # terminal 1: local MongoDB on :27017 (or Docker / Atlas)
npm run dev          # terminal 2: http://localhost:3000
npm test -- --coverage
```

Open `coverage/index.html` for a visual coverage report (locally).

---

## Routes

- `GET /` – basic JSON greeting
- `GET /health` – health check (200 OK)
- `GET /version` – returns `{ version }` from `package.json`
- `GET /info` – returns `{ name, version, node, uptime }`
- `GET /boom` – triggers an error to test the global error handler

Routes are **auto-mounted** from `src/routes/auto/*.route.js` so each student can add a file without touching `src/app.js` (fewer merge conflicts).

### TaskFlow REST API (labs 5 and 6)

Routers in `src/routes/*.route.js`, registered in `src/app.js` under their `/api` prefix.
Data is stored in **MongoDB** (`src/data/db.js` for the connection, `src/data/store.js` for the collections).

### MongoDB

| Variable | Meaning | Default |
|---|---|---|
| `MONGODB_URI` | Connection string (`mongodb://127.0.0.1:27017`, or Atlas `mongodb+srv://…`) | required |
| `MONGODB_DB` | Database name | `taskflow` |
| `MONGODB_SEED` | `false`: a new database starts empty instead of receiving the seed data | seed on |

`src/index.js` loads them from `.env` (copy `.env.example`) and connects **before** listening, so a wrong URI
stops the server at once. Three ways to get a MongoDB locally:

- `npm run db:dev`: a real `mongod` downloaded by `mongodb-memory-server`, no Docker needed; data kept in `.mongo-data/`
- `docker compose up -d`: the `mongo:8` image of `docker-compose.yml`
- MongoDB Atlas (free cluster): put its `mongodb+srv://` URI in `.env`

**How the data is stored**

- Collections `projects`, `tasks`, `comments`, plus `counters` (last id given in each collection).
- The API keeps its **numeric ids** (`/api/tasks/3`), so its contract and the React frontend did not change:
  `id` is a field with a unique index, new ids come from an atomic `$inc` on `counters` (two requests never get the
  same id, a deleted id is never reused), and MongoDB's `_id` is never sent to clients.
- Unique index on the project name, case-insensitive (collation): a duplicate name is a 409, even when two requests
  arrive at the same time.
- A brand new database receives the seed data (2 projects, 4 tasks, 1 comment) once; deleting everything later does
  not bring it back.
- Filters (`status`, `assignee`, `q`) and pagination (`page`, `limit`) are MongoDB queries (`$regex` on escaped user
  input, `skip`/`limit` + `countDocuments`).
- Deleting a project deletes its tasks' comments, then its tasks, then the project (children first, so nothing is left
  orphaned if a step fails). MongoDB transactions would need a replica set; they are not used.
- Async routes are wrapped in `asyncHandler` (`src/utils/asyncHandler.js`): if MongoDB fails, the global error
  handler answers a JSON 500 instead of leaving the request hanging (Express 4 does not catch rejected promises).

| Jira | Method & path | Description |
|---|---|---|
| DEVOPS-11 | `GET /api/projects` | List projects |
| DEVOPS-11 | `GET /api/projects/:id` | One project (404 if unknown) |
| DEVOPS-11 | `POST /api/projects` | Create `{ name, description? }` → 201, 409 if the name is taken |
| DEVOPS-12 | `GET /api/projects/:projectId/tasks?status=&assignee=&q=&page=&limit=` | List, filter, search and paginate the tasks of a project |
| DEVOPS-12 | `POST /api/projects/:projectId/tasks` | Create `{ title, description?, status?, assignee?, dueDate? }` |
| DEVOPS-13 | `GET /api/tasks/:id` | One task |
| DEVOPS-13 | `PATCH /api/tasks/:id` | Update title, description, status (`todo`, `in_progress`, `done`), assignee, dueDate |
| DEVOPS-13 | `DELETE /api/tasks/:id` | Delete a task and its comments → 204 |
| DEVOPS-14 | `GET /api/tasks/:taskId/comments` | Comments of a task, oldest first |
| DEVOPS-14 | `POST /api/tasks/:taskId/comments` | Add `{ author, content }` |
| DEVOPS-15 | `GET /api/dashboard?projectId=` | Task counts by status, overdue tasks, completion rate |
| DEVOPS-18 | `PUT /api/projects/:id` | Replace `{ name, description? }` → 200, 409 if the name is taken |
| DEVOPS-18 | `DELETE /api/projects/:id` | Delete a project, its tasks and their comments → 204 |
| DEVOPS-19 | `GET /api/tasks?page=&limit=` | List the tasks of every project |
| DEVOPS-19 | `PUT /api/tasks/:id` | Replace `{ title, description?, status?, assignee?, dueDate? }` (omitted fields get their default) |
| DEVOPS-20 | `GET /api/tasks/:taskId/comments/:id` | One comment of the task |
| DEVOPS-20 | `PUT /api/tasks/:taskId/comments/:id` | Replace `{ author, content }`, sets `updatedAt` |
| DEVOPS-20 | `DELETE /api/tasks/:taskId/comments/:id` | Delete a comment → 204 |

### Full CRUD per entity (lab 6)

| Entity | List all | Retrieve by ID | Create | Update | Delete |
|---|---|---|---|---|---|
| Project | `GET /api/projects` | `GET /api/projects/:id` | `POST /api/projects` | `PUT /api/projects/:id` | `DELETE /api/projects/:id` |
| Task | `GET /api/tasks` (all) · `GET /api/projects/:projectId/tasks` | `GET /api/tasks/:id` | `POST /api/projects/:projectId/tasks` | `PUT /api/tasks/:id` · `PATCH /api/tasks/:id` | `DELETE /api/tasks/:id` |
| Comment | `GET /api/tasks/:taskId/comments` | `GET /api/tasks/:taskId/comments/:id` | `POST /api/tasks/:taskId/comments` | `PUT /api/tasks/:taskId/comments/:id` | `DELETE /api/tasks/:taskId/comments/:id` |

Errors always use the shape `{ "error": true, "message": "..." }` with 400 (invalid input), 404 (unknown id) or 409 (conflict).

Without `page` and `limit`, list routes answer a plain array. With one of them, they answer
`{ data, pagination: { page, limit, total, totalPages } }` (`limit` defaults to 20, at most 100).

### Postman

`postman/TaskFlow API Postman Collection.json` (v2.1) holds one request per route with test assertions.
Start the server (`npm run dev`), import the file in Postman and run the whole collection in order:
later requests reuse the `projectId` and `taskId` created earlier. From the command line:

```bash
npx newman run "postman/TaskFlow API Postman Collection.json"
```

### JavaScript practice (lab 5, part 2)

- `node js-practice.js`: exercises 2.1–2.4, 2.6 and 2.7 adapted to TaskFlow
- `node main.js`: exercise 2.5 (modules), imports `taskflowData.js`

---

## Frontend (Lab 8)

A React + Vite app in `frontend/` (React Router, PropTypes, custom hooks) on top of the TaskFlow API:
projects (list, create, delete), the task board of a project (create, change status, delete) and the dashboard.

```bash
npm run db:dev              # MongoDB (or Docker / Atlas, see "MongoDB")
npm run dev                 # API on http://localhost:3000
npm run dev:frontend        # app on http://localhost:5173 (Vite proxies /api to the API)
```

| Path | Page |
|---|---|
| `/` | Projects: create a project, see its tasks per status, delete it (asks to confirm: its tasks go with it) |
| `/projects/:id` | Board: three columns (To do, In progress, Done); add a task, change its status from the card, delete it |
| `/dashboard` | Task counts by status, overdue tasks and completion rate, overall and per project |

- `frontend/src/api.js` – the single `fetch` wrapper; API errors (`{ error, message }`) are shown as-is
- `frontend/src/hooks/` – `useProjects`, `useProjectBoard`, `useDashboard`: loading, error and mutations per page
- `frontend/src/components/` – presentational components, each with `propTypes`

**Build and deploy.** `npm run build` (root) installs the frontend and builds it into `public/` (git-ignored).
On Vercel, `public/` is served from the CDN and `/api/*` by the Express function (CI runs `npm run build` before
`vercel build`, because Vercel's Express preset collects `public/` before running the build command); `vercel.json` routes `/` to `index.html`
before the filesystem check (otherwise the Express function, which owns `/`, answers first) and the client
routes (`/projects/:id`, `/dashboard`) to `index.html` so a reload does not 404. `GET /api` returns the
greeting the React app reads (Lab 8), since `/` now serves the frontend on Vercel.

Design notes for the interface live in `PRODUCT.md` and `DESIGN.md`.

---

## Tests

| Level | Question it answers | Where | Command | In CI |
|---|---|---|---|---|
| Unit | Is this function correct? | `test/unit/*.test.js` | `npm run test:unit` | every push / PR |
| Integration | Does each route answer the right status and body? | `test/*.test.js` (Supertest) | `npm run test:integration` | every push / PR |
| Benchmark | How fast is this function, and is the alternative faster? | `test/bench/*.bench.js` (`vitest bench`) | `npm run bench` | every push / PR, informative |
| Smoke | Is the started app alive and wired up? | `test/smoke/*.spec.js` (Playwright) | `npm run test:smoke` | every push / PR, and after each deploy |
| Performance | Under a normal load, do we meet our latency / throughput objectives? | `scripts/perf.js` (autocannon) | `npm run test:perf` | every push / PR, blocking |
| Stress | Where does it break, and does it recover? | `scripts/stress.js` (autocannon) | `npm run test:stress` | `stress.yml`: by hand or nightly |

**Integration tests and MongoDB**: they run against a real MongoDB with no setup. `test/setup/mongo.global.js` starts a
throwaway server with `mongodb-memory-server` (the `mongod` binary is downloaded once, ~100 MB, into
`~/.cache/mongodb-binaries`, cached in CI); each Vitest worker gets its own database, and `resetStore()` puts the seed
back before each test. `resetStore()` refuses to run outside Vitest, and the tests never read `.env`, so they cannot
wipe your real database. Unit tests do not touch MongoDB.

**Benchmarks** measure the hot functions (dashboard stats, task search) on 100 and 10 000 tasks.
Compare two versions on the same machine: `npm run bench -- --outputJson base.json`, change the code, then
`npm run bench -- --compare base.json`. On 10 000 tasks, grouping tasks by project in one pass is ~1.5x faster
than one filter per project, so the dashboard now groups in one pass.

**Performance test**: 20 connections for 20 s on GET routes (projects, filtered tasks, comments, dashboard).
It fails when p99 latency > `PERF_P99_MS` (150 ms) or throughput < `PERF_MIN_RPS` (500 req/s), or on any error.
The script starts the server in a separate process (so the load generator does not slow the server it measures);
set `BASE_URL` to load a server you started yourself. The server needs `MONGODB_URI` (in CI: a `mongo:8` service
container). Only GET routes: POSTs would make the database grow during the run. Do not point it at Vercel: every
request is a billed function invocation.

**Stress test**: the load goes up in stages (10 → 1000 connections) until a stage breaks (error rate > 1 % or
p99 > 1 s), then `/health` must answer again. It fails only if the server crashes or does not recover.
`STRESS_MODE=write` creates tasks instead of reading, so it measures MongoDB writes (one `$inc` on `counters` and
one insert per task). Use a throwaway database.

**Smoke tests** use Playwright's HTTP `request` fixture (no browser). Without `BASE_URL`, Playwright starts
`npm start` itself; with `BASE_URL=https://…` it checks an app that is already running (Vercel preview or production).
They are read-only so they are safe against production. Use `PORT=3105 npm run test:smoke` if port 3000 is taken.
Locally, `npm start` reads `MONGODB_URI` from `.env`, so MongoDB must be running; in CI a `mongo:8` service container
is started next to the job.

`npm test` runs unit and integration together (two Vitest *projects* declared in `vitest.config.js`).
Request validation lives in `src/utils/validation.js` so every rule is unit tested without HTTP.

Coverage thresholds (Lines/Functions/Statements ≥ 80%, Branches ≥ 70%) are set in `vitest.config.js`
(Vitest ignores a `"vitest"` key in `package.json`, so they must live in the config file to be enforced).  
If coverage drops below thresholds, CI fails and blocks the merge (quality gate).

---

## Branch & Commit Convention (Jira-friendly)

- Branch: `feature/<ISSUE-KEY>-<short-desc>` → e.g., `feature/SHMS-12-info-endpoint`
- Commit: `feat(<ISSUE-KEY>): <what>` → e.g., `feat(SHMS-12): implement /info endpoint`
- PR title: `<ISSUE-KEY> | <title>` → e.g., `SHMS-12 | Add /info endpoint`

If you install **GitHub for Jira**, issues will link automatically when the key appears in branch/commit/PR.

---

## CI (GitHub Actions)

`.github/workflows/ci.yml` runs on pushes to `main` and on every PR:

1. `lint` – ESLint, once (Node 22)
2. `test` – Node 20 and 22: unit tests, then unit + integration with the coverage gate; `coverage/` uploaded as an artifact
3. `smoke` – Playwright starts the real server and runs the smoke tests; HTML report uploaded as an artifact
4. `bench` – benchmarks, results uploaded as `bench-results.json` (never fails the build: shared runners are noisy)
5. `perf` – after `smoke`: load test with autocannon, fails when an objective is missed
6. `deploy-preview` (PRs) / `deploy-production` (`main`) – Vercel, see **Deploy** below

`.github/workflows/stress.yml` runs the stress test (read and write) by hand from the Actions tab, with custom
stages, and every weekday night on `main`. The breaking point is written in the job summary.

A newer push on the same branch cancels the run still in progress (`concurrency`).

> Badge (enable after first run):
>
> ```md
> ![CI](https://github.com/<org>/<repo>/actions/workflows/ci.yml/badge.svg)
> ```

---

## Deploy (Vercel)

The app is deployed by GitHub Actions with the Vercel CLI, only after lint, tests, smoke and perf have passed.
`vercel.json` turns off Vercel's own Git deployments so that a commit is never deployed twice or untested.
Vercel runs `src/app.js` (it exports the Express app) as a single Vercel Function, no `app.listen` needed.

| Event | What happens |
|---|---|
| PR from this repo | preview deployment → Playwright smoke tests on the preview URL (shown on the PR as the `preview` environment) |
| push on `main` | production deployment **without** switching the domain → smoke tests on it → `vercel promote` to the production domain |

A production deployment that fails the smoke tests is never promoted, so users keep the previous version.

### One-time setup

1. `vercel login`, then `vercel link` at the repo root (creates the project and `.vercel/project.json`, git-ignored).
2. In `.vercel/project.json`, copy `orgId` and `projectId`.
3. Create a token: Vercel > Account Settings > Tokens.
4. Vercel project > Settings > Deployment Protection > **Protection Bypass for Automation**: generate a secret.
   Previews are protected by Vercel Authentication; the smoke tests send it in the `x-vercel-protection-bypass` header.
5. GitHub > Settings > Secrets and variables > Actions, add:
   `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, `VERCEL_AUTOMATION_BYPASS_SECRET`.
6. MongoDB Atlas: create a cluster and a database user, and allow access from anywhere (`0.0.0.0/0`: Vercel
   functions have no fixed IP). In Vercel project > Settings > Environment Variables, add `MONGODB_URI` and
   `MONGODB_DB`, with a **different `MONGODB_DB` for Preview and Production** so PR previews never touch production
   data. Without them, `/api` answers 500 and the smoke tests stop the deployment.

Until these secrets exist the deploy jobs are skipped with a warning (the pipeline stays green).

Run the smoke tests against any deployment by hand:

```bash
BASE_URL=https://<deployment>.vercel.app VERCEL_AUTOMATION_BYPASS_SECRET=<secret> npm run test:smoke
```

> **MongoDB on Vercel.** Data now lives in MongoDB (Atlas), so it is shared by every function instance and
> survives restarts. Each instance opens one MongoDB client on its first request and reuses it for the next ones
> (`getDb()` caches the connection).
>
> Do not run `test:perf` or `test:stress` against Vercel: every request is a billed function invocation and
> Vercel may rate-limit the traffic as an attack.

---

## Project layout

```
src/
  app.js          # Express app (auto-mount + global error handler)
  index.js        # server entry (not used by tests): loads .env, connects to MongoDB, listens
  routes/auto/    # students add *.route.js files here
  routes/*.route.js # TaskFlow /api routers (lab 5)
  data/db.js      # MongoDB connection (cached client)
  data/store.js   # collections, ids, indexes, seed data
  utils/          # small testable helpers (validation, stats, pagination, asyncHandler...)
postman/          # Postman collection (lab 5)
test/
  *.test.js       # integration (HTTP) tests
  unit/*.test.js  # pure unit tests (validation, stats, store...)
  smoke/*.spec.js # Playwright smoke tests (playwright.config.js)
  bench/*.bench.js # benchmarks (vitest bench)
  setup/          # throwaway MongoDB for the integration tests
  helpers/db.js   # read the database from a test
scripts/
  dev-db.js       # local MongoDB for development (npm run db:dev)
  perf.js         # performance (load) test, autocannon
  stress.js       # stress test, autocannon
  lib/target.js   # starts the server in a child process for the load scripts
```

---

## Useful scripts

- `npm run dev:all` – MongoDB + API + frontend in one terminal (creates `.env` if missing)
- `npm run db:dev` – local MongoDB on port 27017 (data in `.mongo-data/`)
- `npm run dev` – start dev server with nodemon
- `npm test` – run all tests (Vitest)
- `npm run test:unit` / `npm run test:integration` – one level only
- `npm run test:smoke` – Playwright smoke tests
- `npm run bench` – benchmarks
- `npm run test:perf` – performance test
- `npm run test:stress` (`STRESS_MODE=write` for POSTs) – stress test
- `npm test -- --coverage` (or `npm run coverage`) – with coverage
- `npm run lint` – ESLint check

Enjoy the lab!
