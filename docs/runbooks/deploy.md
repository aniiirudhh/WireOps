# Deploy Runbook

> PRD section 6, epic 0.1. Source of truth for getting WireOps to staging/production.

## Environments

| Env | What | URL |
|---|---|---|
| local | `pnpm dev` + `wrangler pages dev` (functions + local D1) | localhost:5173 |
| staging | Cloudflare Pages **preview deployments** (any non-main branch deploy) | `<hash>.wireops.pages.dev` |
| production | Pages production deployment from `main` | wireops.pages.dev |

## Standard deploy (production)

1. Merge to `main` with CI green (typecheck, unit, E2E, bundle budget, headers, audit).
2. `pnpm build`
3. Apply any new D1 migrations BEFORE deploying code that needs them:
   `pnpm dlx wrangler@latest d1 migrations apply wireops-db --remote`
   **MANDATORY** — migrations MUST be applied (`wrangler d1 migrations apply
   wireops-db --remote`) before deploying functions. The progress endpoints
   degrade to 503 ("progress backend not provisioned") on missing schema, but
   relying on that is a failure mode, not a deploy strategy.
4. `pnpm deploy:cloudflare`
5. Smoke check: login flow on production URL + `wrangler pages deployment list`.

`dev.py deploy` is retired — do not use.

## Staging / branch preview

`pnpm dlx wrangler@latest pages deploy apps/web/dist --project-name wireops --branch <branch>`
creates a preview deployment (does not touch production). Note: previews share the
production D1 binding — do not run destructive migration tests against previews;
use `--local` D1 for that.

## Rollback

- **Code:** Pages dashboard → Deployments → "Rollback to this deployment"
  (static assets + functions roll back atomically).
- **Schema:** migrations are forward-only; write a compensating migration
  (`000N_revert_x.sql`) rather than editing applied files.

## Secrets / bindings (Pages project settings)

| Binding | Purpose |
|---|---|
| `DB` (D1: wireops-db) | auth backend |
| `RESEND_API_KEY` | login-code email delivery |
| `AUTH_FROM_EMAIL` | sender address |
| `AUTH_EMAIL_MODE` / `AUTH_DEBUG_CODES` | local dev only — never set in prod (localhost-gated anyway) |

## Alerting (0.5)

Cloudflare dashboard → Notifications: create alert on Pages Functions error rate
(5xx) for the wireops project. Manual setup — verify it exists after project changes.
