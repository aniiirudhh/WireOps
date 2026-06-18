# Phase 4 — Monetization (Dodo Payments) — Implementation Plan

> Executes PRD §10. Provider = **Dodo Payments** (Merchant of Record). See decision
> log entry 2026-06-19. Threat-model gate items must close before launch (PRD §10.4).

## Provider facts (from docs.dodopayments.com, indexed source `dodo-docs`)

- **Merchant of Record**: Dodo is seller of record, remits global tax/VAT (190+
  countries). No card data touches WireOps.
- **Checkout**: server creates a Checkout Session via `dodopayments` SDK
  (`client.checkoutSessions.create({ product_cart:[{product_id,quantity}], customer:{email,name}, return_url })`)
  → returns `checkout_url`; redirect customer. `environment: 'test_mode'` →
  `test.dodopayments.com`; live otherwise. Auth: `bearerToken` = `DODO_PAYMENTS_API_KEY`.
- **Webhooks**: Standard Webhooks spec. Verify HMAC-SHA256 over
  `${webhook-id}.${webhook-timestamp}.${rawBody}` using the dashboard webhook secret;
  compare the base64 signature in the `webhook-signature` header (space-separated
  `v1,<sig>` list); reject if `webhook-timestamp` outside a ±5 min window. Events:
  `subscription.active`, `subscription.updated`, `subscription.renewed`,
  `subscription.on_hold`, `subscription.cancelled`, `subscription.failed`,
  `payment.succeeded`, `payment.failed`. `event.data` carries `subscription_id`,
  `customer` (`customer_id`, `email`), `product_id`, `status`, period fields.
- **No "grace period" primitive**: failed renewal → `on_hold`. WireOps policy keeps
  entitlement active for a 7-day grace window during `on_hold`, then revokes.
  Reactivation is customer-driven via Customer Portal (Update Payment Method).
- **Customer Portal** (hosted): static link
  `https://customer.dodopayments.com/login/{business_id}` (live) /
  `https://test.customer.dodopayments.com/login/{business_id}` (test), or a
  server-created portal session. Customers cancel, change plan, update payment,
  download invoices, retrieve license keys. We build no in-app billing UI.

## Cross-cutting rules (every task obeys)

- **Graceful degradation** (mirrors Phase 2 auth pattern): when
  `DODO_PAYMENTS_API_KEY` / `DODO_WEBHOOK_SECRET` / `DODO_PRO_PRODUCT_ID` /
  `DODO_BUSINESS_ID` env vars are unset, billing endpoints return a client-degrade
  shape (501/disabled), the app stays fully usable, and **all free content keeps
  working offline/unauthenticated** (non-negotiable).
- **Entitlement is server-authoritative.** Client gate is UX only, never security.
- **Migrations applied LOCAL only** in this branch; remote apply is an owner action.
  Endpoints touching new tables degrade (503) when schema absent — reuse
  `isMissingSchemaError` pattern from `functions/_shared/progress.ts`.
- **Free scenario definitions stay in-bundle. Pro definitions are server-served only.**
- No card numbers, no secrets in client bundle, no secrets logged. Origin checks on
  all POSTs; rate limiting on all new endpoints (reuse `checkActionRateLimit`).
- TDD: pure logic (signature verify, entitlement state machine, cert signing) gets
  unit tests first. No emojis. Immutable data.

## Owner actions (documented, NOT code-blocking)

- Create Dodo merchant account; create Pro subscription product(s); copy
  `product_id` → `DODO_PRO_PRODUCT_ID`, `business_id` → `DODO_BUSINESS_ID`.
- Generate API key → `DODO_PAYMENTS_API_KEY`; create webhook endpoint
  (`/api/billing/webhook`), copy secret → `DODO_WEBHOOK_SECRET`. Set all in Pages env.
- Apply migration `0005` remote: `wrangler d1 migrations apply wireops-db --remote`.
- Set `DODO_ENV=test_mode` until go-live, then `live_mode`.
- Generate `CERT_SIGNING_SECRET` (HMAC) for certificate IDs.

---

## Tasks

### Task 4.0 — Billing schema + migration
**Files:** `migrations/0005_billing.sql`, update D1 schema notes in `goal.md`.
Create tables (all `user_id` REFERENCES `users(email)` ON DELETE CASCADE):
- `entitlements` (user_id, product TEXT, tier TEXT, status TEXT
  CHECK in active/on_hold/cancelled/expired, subscription_id TEXT, current_period_end
  INTEGER, grace_until INTEGER NULL, source TEXT, created_at, updated_at; PK user_id+product).
- `billing_webhook_events` (webhook_id TEXT PK, event_type TEXT, subscription_id TEXT,
  received_at INTEGER) — idempotency/replay dedupe.
- `certificates` (id TEXT PK (HMAC), user_id, track_id TEXT, issued_at INTEGER,
  revoked INTEGER DEFAULT 0).
Apply local only. **Acceptance:** migration applies clean local; tables exist; FKs cascade.

### Task 4.1 — Standard Webhooks signature verifier (pure, TDD)
**Files:** `apps/web/functions/_shared/dodoWebhook.ts` + unit tests.
Export `verifyDodoWebhook({ secret, headers, rawBody, now })` →
`{ ok: true, event } | { ok:false, reason }`. HMAC-SHA256 base64 of
`${id}.${timestamp}.${rawBody}`; constant-time compare against each `v1,<sig>` entry;
reject stale timestamp (±5 min). Pure, no network. **Acceptance:** unit tests cover
valid sig, bad sig, missing headers, replayed/stale timestamp, multiple signatures.

### Task 4.2 — Entitlement state machine (pure, TDD)
**Files:** `apps/web/functions/_shared/entitlements.ts` + unit tests.
Export `mergeEntitlementFromEvent(prev, event, now)` → new row (immutable) and
`isEntitled(row, now)`. Encodes: active→entitled; on_hold→entitled until
`grace_until` (event time + 7d) then expired; cancelled→entitled until
`current_period_end` then expired; failed→not entitled. Idempotent re-application.
**Acceptance:** unit tests for each event type, grace expiry boundary, out-of-order
events (newest wins), idempotent replay.

### Task 4.3 — Checkout session endpoint
**Files:** `apps/web/functions/api/billing/checkout.ts`.
POST authenticated (non-guest). Build Dodo Checkout Session (REST `fetch` to
`${base}/checkouts`, base from `DODO_ENV`) with `product_cart` = pro product,
`customer.email` = session email, `return_url`. Return `{ checkout_url }`.
501 client-degrade when env unset; 503 on missing schema; Origin check; rate-limited.
**Acceptance:** returns checkout_url with mocked Dodo; degrades cleanly env-unset;
rejects guest/unauthenticated; rejects bad Origin.

### Task 4.4 — Webhook handler endpoint
**Files:** `apps/web/functions/api/billing/webhook.ts`.
POST (no session — Dodo server-to-server). Read raw body; `verifyDodoWebhook`;
on fail → 400. Dedupe on `webhook_id` (INSERT OR IGNORE into `billing_webhook_events`;
if already present → 200 no-op). Resolve user by `customer.email`; apply
`mergeEntitlementFromEvent`; upsert `entitlements`. 200. 503 on missing schema.
**Acceptance:** valid event upserts entitlement; bad signature→400; replayed
webhook_id→no double-apply; unknown email→200 logged no-op.

### Task 4.5 — Entitlement read endpoint + client gate state
**Files:** `apps/web/functions/api/billing/entitlement.ts`,
`packages/core/src/lib/entitlement.ts` (+ store/hook), tests.
GET authenticated → `{ tier, status, entitledUntil }` from server. Client store caches
it; exposes `useEntitlement()`; **UX gate only**. Guests/offline → free tier.
**Acceptance:** endpoint returns server status; client hook reflects it; offline→free;
no entitlement data trusted from client for security.

### Task 4.6 — Paid content packaging (tier split) + design doc + CI check
**Files:** `docs/design/paid-content-split.md` (design doc, write first),
`ScenarioCard.tier` field, `apps/web/functions/api/content/[id].ts` (serve pro
definitions to entitled users only), build change keeping pro definitions out of the
public bundle, `scripts/check-pro-bundle.mjs` (CI), wire into `.github/workflows/ci.yml`.
Free scenarios stay bundled/offline. **Acceptance:** a pro scenario's success
criteria/resolvers are absent from `apps/web/dist` JS (CI fails if present);
entitled user fetches definition via API; unentitled user blocked server-side.

### Task 4.7 — Certificates (HMAC, public verify)
**Files:** `apps/web/functions/_shared/cert.ts` (+ tests),
`apps/web/functions/api/cert/[id].ts`, `apps/web/src/pages/CertPage.tsx`, route.
HMAC-signed cert id from `CERT_SIGNING_SECRET`; issue on track completion with
server-verified (`verified`, entitled) validations only; public `/cert/:id` verifies +
shows holder/track/date; revoke flips `revoked`. **Acceptance:** valid cert verifies;
tampered id fails; revoked cert shows revoked; only verified+entitled completions issue.

### Task 4.8 — Upgrade UX + Customer Portal + security review/rate-limit sweep
**Files:** upgrade CTA + pro-scenario UX lock in `ScenarioPicker`/debrief,
"Manage billing" → Customer Portal link, `docs/security/phase-4-review.md`,
rate-limit extension on billing endpoints, threat-model gate checkboxes closed.
**Acceptance:** pro scenarios show locked/upgrade affordance (free still load);
portal link opens correct env URL; all billing endpoints rate-limited; security
self-review documented against §10.4 items; threat-model open items checked.

---

## Final gate (after all tasks)
- Dodo test-mode E2E (mocked or test keys): checkout → `subscription.active` →
  entitlement active → pro scenario loads → cancel/`on_hold` → grace → revoked.
- CI: pro definitions absent from bundle; webhook rejects unsigned/bad/replayed.
- Full suite green (typecheck, unit, E2E). Security review signed off.
- Update `goal.md` Status row 4 → COMPLETE with owner-action notes.
