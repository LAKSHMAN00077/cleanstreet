# CleanStreet

CleanStreet is a full-stack web app for reporting dumped waste in your neighbourhood. Residents
submit a report with a location, description, and photo; admins triage reports and track them from
`pending` to `resolved`.

## Problem statement

Illegal dumping often goes unreported because there is no simple channel between residents and the
teams that clean it up. CleanStreet closes that gap with a lightweight reporting flow, a personal
dashboard for tracking your submissions, and an admin console for managing every report.

## Features

- Register / log in with JWT-based sessions
- Submit waste reports with photo upload (Cloudinary) and client + server validation
- Personal dashboard with stats (total / open / resolved), password change, account deletion
- Admin console to list reports, update status, delete reports, reset user passwords, delete users
- Structured JSON logging on both server and client
- `/health` and `/metrics` endpoints for uptime and request counters

## Stack

| Layer    | Tech                                                        |
| -------- | ----------------------------------------------------------- |
| Frontend | React 18, Vite, React Router, Axios                         |
| Backend  | Node.js 20+, Express, Mongoose (MongoDB), Cloudinary SDK    |
| Testing  | Vitest + React Testing Library (frontend), Jest + Supertest (backend) |
| Tooling  | ESLint, Prettier, TypeScript (typechecking via JSDoc), Zod, Pino, Docker, GitHub Actions CI |

Both packages are typechecked with `tsc --noEmit` (`npm run typecheck`) using JSDoc annotations,
validated with Zod schemas on the server, and log structured JSON via Pino.

## Folder structure

```
.
├── .github/workflows/ci.yml     # CI: lint + tests on push/PR
├── backend/
│   ├── src/
│   │   ├── config/              # env, db connection, cloudinary
│   │   ├── controllers/         # auth, report, admin handlers (+ __tests__)
│   │   ├── middleware/          # auth, validation, logging, error handler
│   │   ├── models/              # User, Report
│   │   ├── routes/              # /api route table
│   │   └── utils/               # logger, metrics, tokens
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/          # dashboard/, admin/, ProtectedRoute
    │   ├── context/             # AuthContext
    │   ├── lib/                 # api client, logger, cloudinary, validation
    │   ├── pages/               # Home, Login, Register, createReport, userDashboard, AdminDashboard (+ __tests__)
    │   └── test/                # vitest setup
    ├── .env.example
    └── package.json
```

## Getting started

Prerequisites: Node.js >= 20 and npm.

### Backend

```bash
cd backend
npm install
cp .env.example .env        # fill in real values (see below)
npm run dev                 # starts on http://localhost:5000
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env        # fill in real values (see below)
npm run dev                 # starts on http://localhost:5173
```

### Environment variables

Backend (`backend/.env`, see `backend/.env.example`):

| Variable                | Description                          |
| ----------------------- | ------------------------------------ |
| `NODE_ENV`              | `development` or `production`        |
| `PORT`                  | API port (default `5000`)            |
| `MONGODB_URI`           | MongoDB connection string            |
| `JWT_SECRET`            | Long random secret for signing JWTs  |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary account name              |
| `CLOUDINARY_API_KEY`    | Cloudinary API key                   |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret                |
| `ROBOFLOW_API_KEY`      | Roboflow key (image classification)  |

Frontend (`frontend/.env`, see `frontend/.env.example`):

| Variable                        | Description                              |
| ------------------------------- | ---------------------------------------- |
| `VITE_API_BASE_URL`             | Base URL of the API (`http://localhost:5000/api`) |
| `VITE_CLOUDINARY_CLOUD_NAME`    | Cloudinary cloud name for direct uploads |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | Unsigned upload preset                   |

Never commit `.env` files — they are gitignored on purpose.

## Running tests

Both suites run fully offline: backend tests mock the database models, frontend tests are pure unit
and render tests. No Cloudinary/MongoDB accounts are needed.

```bash
cd backend && npm test            # Jest + Supertest
cd frontend && npm test           # Vitest + React Testing Library

cd backend && npm run test:coverage   # with coverage thresholds enforced
cd frontend && npm run test:coverage  # with coverage thresholds enforced

cd backend && npm run typecheck   # tsc --noEmit over JSDoc-typed sources
cd frontend && npm run typecheck
```

Coverage minimums (enforced in CI): backend ≥70% statements/lines and functions, ≥60% branches;
frontend ≥60% statements/lines/functions, ≥50% branches.

## Linting & dependency audit

```bash
cd backend && npm run lint
cd frontend && npm run lint
```

CI runs lint, typecheck, tests with coverage, and `npm audit --audit-level=high` for both packages
on every push and pull request (`.github/workflows/ci.yml`). Dependabot keeps npm dependencies and
GitHub Actions updated weekly (`.github/dependabot.yml`).

## Running with Docker

The full stack (MongoDB + API + web) starts with one command:

```bash
docker compose up --build
```

- Web app: http://localhost:8080
- API health check: http://localhost:5000/health

Cloudinary/Roboflow keys can be provided via environment variables when launching compose; image
upload is optional for local development.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Changelog lives in [CHANGELOG.md](CHANGELOG.md).
