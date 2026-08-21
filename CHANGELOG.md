# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
