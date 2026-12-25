# opengate-ui

Mobile-first PWA for OpenGate society gate and resident operations. Foundation stack: Vite, React 19, TypeScript, Tailwind, motion, i18next, Dexie.

## Commands

```bash
pnpm dev          # dev server (/playground in development)
pnpm typecheck
pnpm lint
pnpm test
pnpm gen:api      # export OpenAPI from sibling API + refresh src/generated/api-types.ts
```

## OpenGate API (sibling repo)

This app expects **`../opengate-api`** next to this folder (not inside it). Types are **not** read from a committed `openapi.yaml` in the API repo.

**Before `pnpm gen:api` or after pulling UI changes:**

1. **`git pull` in both `opengate-api` and `opengate-ui`** — stay on the same feature branch pair when doing cross-repo work.
2. `pnpm install` in each repo if `package.json` changed.
3. Run **`pnpm gen:api`** from this directory (calls `pnpm export:openapi` in the API, then `openapi-typescript` on gitignored `openapi.json`).
4. Commit **`src/generated/api-types.ts`** when API endpoints or DTOs changed.

**API-only work:** pull API → `pnpm gen:api` here → commit `api-types.ts` with your UI follow-up.
