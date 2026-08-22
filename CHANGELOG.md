# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Zod schema validation for all request bodies (`registerSchema`, `loginSchema`, `reportSchema`,
  `reportStatusSchema`, `resetPasswordSchema`) replacing ad-hoc field checks.
- Pino structured JSON logging on the backend (`utils/logger`), configurable via `LOG_LEVEL`.
- Typechecking with `tsc --noEmit` over JSDoc-typed sources in both packages (`npm run typecheck`).
- Test suites for auth/report controllers, validation schemas, auth middleware, error handler,
  metrics, tokens, password helpers (backend) and AuthContext, Login, Register, Home, Sidebar,
  ReportsTable, PasswordUpdateModal, DeleteAccountModal, api client, cloudinary uploader
  (frontend) — 99 specs total.
- Enforced coverage thresholds plus `npm run test:coverage` scripts in both packages.
- `npm audit --audit-level=high` gate and coverage run in CI; Docker image build job.
- Dependabot config for npm (frontend + backend) and GitHub Actions, weekly.
- Backend/frontend Dockerfiles and root `docker-compose.yml` (MongoDB + API + web) with an nginx
  reverse proxy for `/api`.

### Changed

- Password hashing moved from the User model into typed `utils/password.js` helpers.
- Error construction centralized in `middleware/validate.js#httpError` carrying status + code.
- Cloudinary upload configuration is now read lazily per call.
- Frontend upgraded to Vite 8 / Vitest 4 / React Router 7 clearing all known npm audit advisories.

## [1.0.0] - 2026-08-21

### Added

- Auth flow: register, login, JWT sessions (`AuthContext` + `/api/auth` routes).
- Waste report creation with Cloudinary photo upload configured via env vars
  (`VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET`).
- User dashboard with report stats, extracted `Sidebar`, `PasswordUpdateModal`,
  `DeleteAccountModal` components.
- Admin console: list/update/delete reports, list users, reset passwords, delete users.
- Structured JSON logging (`utils/logger`) and `/health` + `/metrics` endpoints.
- Input validation helpers shared by controllers (`middleware/validate.js`).
- Test suites: Jest + Supertest (backend), Vitest + React Testing Library (frontend).
- CI workflow running lint + tests for both packages on push/PR.
- ESLint + Prettier configs for frontend and backend.
- `.env.example` files for both packages; `.env` gitignored.
- README with getting-started, env var tables, and test instructions;
  CONTRIBUTING.md and CHANGELOG.md.
