**English** · [Español](README.es.md)

# GTM — Study Planner (Frontend)

GTM (Gestor de Tareas Moderno, "Modern Task Manager") is an academic
productivity web application for students: tasks, subjects/labels, a
calendar and reminders in one place. This repository contains the web
client, built with **Next.js 16 (App Router)**, **React 19**, **strict
TypeScript** and **Tailwind CSS 4**. It follows a feature-first architecture,
uses **TanStack Query** for remote state, **React Hook Form + Zod** for forms
and the «Agenda de estudio» (study planner) visual identity with light/dark
themes, Spanish/English and a WCAG 2.2 AA target.

The backend (Spring Boot, MySQL, REST API v2) lives in the companion
repository [**gtm-api**](https://github.com/JaredChR/gtm-api).

## Project status

- **First public release: [v1.0.0](https://github.com/JaredChR/gtm-frontend/releases/tag/v1.0.0)**
  (2026-12-21), requires gtm-api v2.0.0. Automated checks pass (see
  [Tests](#tests)) and a manual accessibility pass with NVDA, 200% zoom and a
  real mobile device found no issues (`GTM-QA-006`); this is not a WCAG
  conformance certification. Details in
  [`docs/operations/release-validation.md`](docs/operations/release-validation.md)
  and [`docs/testing/accessibility-audit.md`](docs/testing/accessibility-audit.md).
- **No public deployment.** The project runs as a reproducible local demo. A
  reference production configuration is prepared in
  [`docs/operations/production-deployment.md`](docs/operations/production-deployment.md),
  pending a hosting provider and authorization.
- No tag, release or image has been published to an external registry.

## Screenshots

Real screenshots of the local demo using exclusively synthetic data. The full
set and the demo video are in
[`docs/presentation/evidence.md`](docs/presentation/evidence.md) (in Spanish).

![“Today” home in the light theme: greeting, quick task capture, today's agenda, monthly mini calendar and the next 7 days](docs/presentation/screenshots/02-dashboard-claro.png)

![Weekly calendar view with tasks placed on their due day](docs/presentation/screenshots/06-calendario-semana.png)

<img src="docs/presentation/screenshots/09-movil-tareas.png" alt="Task list on a 390 px mobile viewport with search, filters and statuses" width="320">

## Features

- **Public landing page** with a feature tour and a terms page.
- **Auth v2**: login, sign-up with Turnstile, session restore, automatic
  refresh, logout and password recovery/reset. Optional OAuth (Google/GitHub)
  in development. The session travels in backend-issued `HttpOnly` cookies;
  the client sends CSRF tokens and never stores tokens in
  `localStorage`/`sessionStorage`.
- **“Today” home**: quick task capture, today's agenda, overdue tasks with an
  option to move them to today, mini calendar, next 7 days, reminders and
  real statistics.
- **Tasks**: list with search and filters (status, priority), creation with
  description/priority/due date, detail view with full editing, partial
  PATCH, complete/reopen and delete.
- **Labels and subtasks**: label CRUD with color and unique name, a subtask
  checklist, and assigning labels to tasks.
- **Calendar**: monthly and weekly views with navigation, the selected day's
  agenda and links to task details.
- **UTC dates**: local inputs are converted to ISO UTC (`Z`) on save and
  displayed in the browser's local time zone; the calendar and agenda compute
  local day boundaries converted to UTC (see
  [ADR-0003](docs/adr/0003-fechas-utc-cliente.md)).
- **In-app reminders**: creation with a local date converted to UTC, status
  list, mark as read and delete.
- **Private attachments**: upload with status progress, authenticated
  download and deletion, with client-side size/extension validation.
- **Profile and security**: edit name/time zone, change password, list/revoke
  sessions and delete account.
- **Administration**: real backend health, `ADMIN` role only.
- **Preferences**: light/dark theme and Spanish/English language.
- **Web quality**: security headers/CSP, metadata/OpenGraph, `robots.txt`,
  `sitemap.xml`, `noindex` on private routes and a client-side session guard
  (actual authorization always happens in the backend).

## Architecture

A feature-first Next.js client that consumes only the `gtm-api` REST API v2
through a shared HTTP client (cookies, CSRF and refresh). Each feature lives
in `src/features/<feature>/` with `components`, `containers` and `lib`.

```text
src/
├── app/             # App Router routes (public and protected)
├── config/          # Routes and public site data
├── features/        # admin, app-shell, attachments, auth, calendar,
│                    # dashboard, labels, landing, profile, reminders,
│                    # subtasks, tasks
├── lib/             # api-client with CSRF/refresh, validated env, headers
├── providers/       # Auth, Query, Theme and Language
├── shared/          # UI, layout, brand and shared components
├── test/            # Test utilities
└── types/           # Presentation models; generated/ holds API transport types
docs/adr/            # Client architecture decisions
```

More detail (documentation is in Spanish):

- Architecture, routes and sequences (`GTM-OSS-004`):
  [`docs/architecture/overview.md`](docs/architecture/overview.md).
- Architecture decisions: [ADR index](docs/adr/README.md).
- «Agenda de estudio» visual system:
  [`docs/design/system.md`](docs/design/system.md).

## Stack

Versions declared in [`package.json`](package.json) (resolved in
`pnpm-lock.yaml`):

| Area | Technology |
|---|---|
| Framework | Next.js 16.5.2 (App Router, `standalone` output), React / React DOM 19.3.1 |
| Language | TypeScript 5 (strict) |
| Styling | Tailwind CSS 4.3.5, `class-variance-authority`, `tailwind-merge`, `lucide-react` |
| Remote state | TanStack Query 5 |
| Forms | React Hook Form 7 + Zod 4.6.7 |
| Dates | date-fns 4.4.0 |
| Testing | Vitest 5.1.2, Testing Library, jsdom, Playwright 1.66, `@axe-core/playwright` |
| Quality | ESLint 9 (`eslint-config-next`), Prettier 3 |

## Requirements

- Node.js 24 LTS and pnpm 12 (`pnpm-lock.yaml` is committed).
- GTM API at `http://localhost:2828/api/v2` by default
  ([gtm-api](https://github.com/JaredChR/gtm-api) repository).
- For E2E, performance and visual evidence: Docker, the sibling repository
  `../gtm-api` (with `docker-compose.yml` and `docker-compose.demo.yml`) and
  Playwright's Chromium (`pnpm exec playwright install chromium`).

## Installation

```powershell
git clone https://github.com/JaredChR/gtm-frontend.git
cd gtm-frontend
Copy-Item .env.example .env.local
pnpm install --frozen-lockfile
```

For E2E and the integrated demo, also clone
[gtm-api](https://github.com/JaredChR/gtm-api) as a sibling directory
(`../gtm-api`).

## Configuration

Relevant public variables (none of them are secret), defined in
[`.env.example`](.env.example):

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | API v2 base URL (`http://localhost:2828/api/v2`) |
| `NEXT_PUBLIC_APP_URL` | Public URL for metadata/sitemap (`http://localhost:3000`) |
| `NEXT_PUBLIC_APP_ENV` | `development`, `staging` or `production` |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Public Turnstile site key; the test key is only allowed outside production |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `NEXT_PUBLIC_GITHUB_CLIENT_ID` | Optional OAuth in development |

Do not store secrets in `NEXT_PUBLIC_*` variables or in the browser. Public
client IDs only control whether the buttons are shown; the actual
configuration and secrets live in the backend. The OAuth v2 flow is handled
by the server: the frontend requests the URL with state/PKCE, redirects to
the provider and sends `code` + `state` to the callback with HttpOnly cookies
and CSRF. Provider emails must be verified; a collision with a local account
returns a conflict, and linking to an existing account is done from an
authenticated session.

## Running

With the API available at `NEXT_PUBLIC_API_BASE_URL`:

```powershell
pnpm dev
```

The app is served at `http://localhost:3000`. The integrated demo with the
backend, MySQL and Mailpit is started from the sibling `gtm-api` repository
using `docker-compose.demo.yml` (see the `gtm-api` README).

### Commands

| Command | Purpose |
|---|---|
| `pnpm dev` | Development server |
| `pnpm lint` | ESLint |
| `pnpm exec tsc --noEmit` | Type checking |
| `pnpm test` | Vitest + Testing Library |
| `pnpm test:watch` | Vitest in watch mode |
| `pnpm openapi:snapshot` | Refreshes `openapi/gtm-api-v2.json` from a running API (`OPENAPI_URL`, default `http://localhost:2828/v3/api-docs`) |
| `pnpm openapi:types` | Regenerates `src/types/generated/api-v2.ts` from the snapshot |
| `pnpm openapi:check` | Fails if the generated types do not match the snapshot (runs in CI) |
| `pnpm test:e2e` | Playwright against an already running stack (`E2E_BASE_URL`/`E2E_API_URL`) |
| `pnpm test:e2e:stack` | Starts the isolated demo with Docker Compose and runs Playwright |
| `pnpm test:perf:stack` | Starts the isolated demo, loads synthetic fixtures and generates the performance baseline (API, SQL, Web Vitals) |
| `pnpm capture:evidence` | Starts the isolated demo with synthetic data and generates screenshots and a video in `docs/presentation/` (`GTM-DOC-001`) |
| `pnpm build` | Production build |
| `pnpm start` | Production server after the build |

### Docker

The image uses Next.js `standalone` output, a non-root user and a healthcheck
at `/api/health`:

```powershell
docker build `
  --build-arg NEXT_PUBLIC_API_BASE_URL=http://localhost:2828/api/v2 `
  --build-arg NEXT_PUBLIC_APP_URL=http://localhost:3000 `
  --build-arg NEXT_PUBLIC_APP_ENV=development `
  -t gtm-frontend:local .
docker run --rm --name gtm-frontend-check -p 127.0.0.1:3000:3000 gtm-frontend:local
Invoke-RestMethod http://127.0.0.1:3000/api/health
```

- `NEXT_PUBLIC_*` variables are inlined at build time; use a real Turnstile
  site key and `NEXT_PUBLIC_APP_ENV=production` for production.
- `.env.local` is excluded by `.dockerignore` and is never copied into the
  image.

## Tests

```powershell
pnpm lint
pnpm exec tsc --noEmit
pnpm test
pnpm build
```

Reference figures from the latest validation (2026-12-21, see
[`docs/operations/release-validation.md`](docs/operations/release-validation.md)):

| Check | Result |
|---|---|
| `pnpm lint` | 0 errors, 0 warnings |
| `pnpm exec tsc --noEmit` | OK |
| `pnpm test` | 51 files / 255 tests OK |
| `pnpm build` | Standalone build OK |
| `pnpm test:e2e:stack` | 18/18 E2E tests, including security and axe WCAG 2.2 AA |
| `pnpm test:perf:stack` | Reproducible API/SQL/Web Vitals baseline |
| `pnpm capture:evidence` | 9 screenshots and `demo.webm` regenerated |

Unit tests cover the HTTP client (cookies, CSRF, refresh, binary download),
each feature's adapters, authentication/recovery forms, security headers and
the main UI flows. GitHub Actions CI runs lint, type checking, tests, hadolint
and the build and, in a separate workflow, the Playwright E2E tests against
the integrated demo; additional workflows run CodeQL and Trivy with SBOMs.

### Playwright E2E (`GTM-QA-004`)

The E2E journeys cover login/route protection, HttpOnly cookies, session
revocation, ES/EN and theme preferences, tasks with labels, subtasks,
reminders, calendar, cross-account isolation, profile, password change and
account deletion.

```powershell
pnpm test:e2e:stack
```

- The script creates an ephemeral Compose project (`gtm-e2e-<pid>`), uses
  ports `3000/2828/3307/8025` (overridable with `E2E_FRONTEND_PORT`,
  `E2E_API_PORT`, `E2E_MYSQL_PORT`, `E2E_MAILPIT_PORT`), disables Turnstile
  and authentication rate limits via `e2e/docker-compose.e2e.yml`, runs
  Playwright with the `America/Costa_Rica` time zone and removes its own
  containers and volumes when finished.
- To run only Playwright against an already available stack:
  `E2E_BASE_URL=http://localhost:3000 E2E_API_URL=http://localhost:2828/api/v2 pnpm test:e2e`
  (in PowerShell: `$env:E2E_BASE_URL=...`).
- Test users are created through the API with unique emails; the suite uses
  no real credentials or production data.
- `e2e/a11y.spec.ts` and `e2e/a11y-zoom-dialog.spec.ts` cover `GTM-QA-006`:
  axe-core WCAG 2.2 AA in ES/EN and light/dark, reflow at 320 px, 200 % zoom,
  skip link, visible focus, keyboard use of dialogs, associated errors and
  reduced motion. Automated auditing alone does not establish conformance;
  evidence and the manual verification (NVDA, 200 % zoom, real mobile) are in
  [`docs/testing/accessibility-audit.md`](docs/testing/accessibility-audit.md).

### Performance baseline (`GTM-QA-005`)

```powershell
pnpm test:perf:stack
```

The `scripts/perf-baseline.mjs` script creates an ephemeral Compose project,
seeds 100 users with 100 tasks each via SQL, records hardware/versions,
measures p50/p95/p99 for list/detail/write operations at concurrency 10,
counts data statements per request with `mysql.general_log` and measures
TTFB/FCP/LCP/CLS in headless Chromium. It generates
[`docs/testing/performance-baseline.md`](docs/testing/performance-baseline.md)
with figures, targets, findings and limitations; it requires the sibling
repository `../gtm-api` and Docker.

### Visual evidence (`GTM-DOC-001`)

```powershell
pnpm capture:evidence
```

Starts a temporary stack with synthetic data, regenerates the screenshots in
`docs/presentation/screenshots/` and the `docs/presentation/demo.webm` video,
and removes its containers and volumes when finished. See
[`docs/presentation/evidence.md`](docs/presentation/evidence.md).

## API contract

The frontend consumes the REST API v2. The source of truth for the contract
is the backend's OpenAPI document, described in
[`gtm-api/docs/api/v2-contract.md`](https://github.com/JaredChR/gtm-api/blob/main/docs/api/v2-contract.md).

Transport types are generated, not written by hand (ADR-0005):

- `openapi/gtm-api-v2.json` is a reviewed snapshot of `/v3/api-docs` (v2 paths only).
- `src/types/generated/api-v2.ts` is generated from it with `openapi-typescript`.
  Never edit it; services alias it, for example `ApiSchema<"TareaDto">`.
- CI fails if the generated types do not match the snapshot, and the E2E stack
  fails if the running API (gtm-api `main`) differs from the snapshot.

To pick up an API change, merge the backend first, start the API and run
`pnpm openapi:snapshot && pnpm openapi:types`, then review the snapshot diff.

## Security

- The session lives in `HttpOnly` cookies issued by `gtm-api`; write requests
  send the CSRF token and the client never stores tokens in `localStorage` or
  `sessionStorage`.
- Only public `NEXT_PUBLIC_*` variables are included in the bundle; secrets
  live in the backend.
- `next.config.ts` applies security headers and CSP; the session guard does not
  replace backend authorization.
- Report vulnerabilities privately as described in [`SECURITY.md`](SECURITY.md).
- Security regression matrix (`GTM-QA-007`):
  [`docs/security/regression-matrix.md`](docs/security/regression-matrix.md).
- Supply chain, pinned actions and images (`GTM-DEP-007`):
  [`docs/operations/supply-chain.md`](docs/operations/supply-chain.md).

## Contributing

- Contribution guide: [`CONTRIBUTING.md`](CONTRIBUTING.md).
- Code of conduct: [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).
- Guide for development agents: [`AGENTS.md`](AGENTS.md).
- Changelog: [`CHANGELOG.md`](CHANGELOG.md).

### Keeping translations in sync

`README.md` (English) is the primary README and `README.es.md` is its Spanish
version. Any change to one must be reflected in the other in the same pull
request.

## Related documentation

- Frontend tooling review (`GTM-DEP-006`):
  [`docs/operations/tooling.md`](docs/operations/tooling.md).
- Release validation (`GTM-QA-008`):
  [`docs/operations/release-validation.md`](docs/operations/release-validation.md).
- Reference production deployment (`GTM-INFRA-008`):
  [`docs/operations/production-deployment.md`](docs/operations/production-deployment.md).
- Visual evidence with synthetic data (`GTM-DOC-001`):
  [`docs/presentation/evidence.md`](docs/presentation/evidence.md).

## Roadmap

See [`ROADMAP.md`](ROADMAP.md).

## License

Distributed under the MIT License. See [`LICENSE`](LICENSE). Third-party
licenses (including the Geist fonts under OFL-1.1 and libvips LGPL notes) are
listed in [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

## Related repository

- Backend (REST API v2, Spring Boot, MySQL):
  [JaredChR/gtm-api](https://github.com/JaredChR/gtm-api).
