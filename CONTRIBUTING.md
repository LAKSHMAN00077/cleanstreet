# Contributing to CleanStreet

Thanks for helping out! Please follow these conventions so the history stays reviewable.

## Workflow

1. Create a branch per feature or fix.
2. Ship the change **together with its tests** in a small, focused commit
   (e.g. `test: add createReport validation tests`, `fix: correct password length check`).
3. Avoid bulk commits that mix formatting, refactors, and features.

## Before opening a PR

```bash
cd backend  && npm run lint && npm test
cd frontend && npm run lint && npm test
```

Both must pass locally; CI runs the same commands on every push and pull request.

## Code style

- ESLint + Prettier configs live in each package (`.eslintrc.cjs`, `.prettierrc`).
- `console.log` is banned by lint — use the structured logger (`backend/src/utils/logger.js`,
  `frontend/src/lib/logger.js`).
- Keep source files under ~150 LOC; split components when they grow.

## Environment variables

Never commit real secrets. Copy `.env.example` to `.env` and fill in local values. If you add an
environment variable, update both `.env.example` files and the README table in the same commit.
