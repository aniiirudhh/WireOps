# Phase 4 Security Review — Monetization Surface

> PRD section 10, epic 4.4 (mandatory gate). Structured self-review against
> `docs/security/threat-model.md` before Phase 4 launch. Date: 2026-07-04.
> Reviewed surface: commits `cb208cf..462cb46` on `feat/phase-4-monetization`.

## Scope

New attack surface introduced by Phase 4: Dodo Payments webhook ingestion,
checkout-session creation, entitlement reads, server-served pro content, and
public certificate verification. Provider: Dodo Payments as Merchant of Record
(no card data ever touches WireOps; Dodo hosts checkout and the customer
portal).

## Gate items (threat-model "Open items" for Phase 4)

### 1. Webhook forgery / replay — CLOSED

- Verification follows the Standard Webhooks spec in
  `functions/_shared/dodoWebhook.ts` (pure, 18 unit tests): HMAC-SHA256 over
  `${webhook-id}.${webhook-timestamp}.${rawBody}` with the dashboard secret
  (`whsec_` and bare forms), base64 signature matched against every `v1` token
  using a constant-time XOR-accumulate compare, +/-5 minute timestamp window
  rejecting both stale and future timestamps.
- Raw body is read before any parsing; the signature covers the exact bytes.
- Replay: `billing_webhook_events.webhook_id` is the primary key; the handler
  INSERT OR IGNOREs first and acknowledges duplicates without re-applying
  (dedupe gates the entitlement apply — verified by unit test).
- Bad signature returns a generic 400 with no oracle detail. Missing secret
  degrades 503, never 500.
- Out-of-order events cannot regress state: `mergeEntitlementFromEvent` is
  newest-wins on the event timestamp and idempotent on re-apply (29 tests,
  including composed on_hold-to-renewed and cancelled-lapse sequences).

### 2. Entitlement bypass / paid-content bundle leak — CLOSED

- Pro scenario definitions exist only in `apps/web/functions/content/*`,
  compiled into the Pages Functions worker. The client bundle carries locked
  card metadata only (`packages/scenarios/src/proIndex.ts`).
- `GET /api/content/[id]` is fail-closed: 401 without a session, 503 when the
  entitlement schema is unverifiable, 403 unentitled, and 404 only after the
  entitlement gate so the pro catalog cannot be enumerated by unentitled
  callers (`_shared/proContentGate.ts`, pure, unit-tested).
- CI gate `scripts/check-pro-bundle.mjs` extracts definition-only string
  literals (metadata literals excluded) and fails the build if any appears in
  `apps/web/dist` JS. Detection proven: clean pass, induced leak fails exit 1,
  restored pass.
- The client entitlement store is a UX gate only and is documented as such;
  the server re-checks entitlement on every content fetch. A stale client
  cache past `entitledUntil` self-downgrades to free.

### 3. Certificate forgery — CLOSED

- Cert ids are deterministic HMAC-SHA256 (`cert_` + hex) over
  `userId.trackId.issuedAt` with `CERT_SIGNING_SECRET`
  (`functions/_shared/cert.ts`, pure, Web Crypto, constant-time verify shared
  with the webhook implementation).
- `GET /api/cert/[id]` recomputes the signature over the stored row before
  trusting it: a forged or tampered id 404s even if a row lookup could be
  induced. Revocation flips `revoked` and the endpoint reports it.
- Public responses mask the holder email (first char + *** + domain); the full
  email is never emitted on the public surface.

### 4. IDOR on progress/billing endpoints — CLOSED (Phase 2 pattern held)

- Every billing read/write keys on the server-session email
  (`requireSession`), never on client-supplied identifiers. The webhook
  resolves users by looking the event's customer email up in `users` and
  no-ops for unknown customers; `entitlements.user_id` is always the
  users-table-resolved email, never raw event data.
- Events without a `product_id` are acknowledged without applying, preventing
  empty-key entitlement rows invisible to the read path.

### 5. Rate limiting on new endpoints — CLOSED (one documented exclusion)

| Endpoint | Limit | Key |
|---|---|---|
| POST /api/billing/checkout | 10 / 10 min | `billing-checkout:<email>` |
| GET /api/billing/entitlement | 60 / 10 min | `billing-entitlement:<email>` |
| GET /api/content/[id] | 60 / 10 min | `pro-content:<email>` (sessioned only) |
| GET /api/cert/[id] | 30 / 10 min | `cert-verify:<CF-Connecting-IP>` (public) |
| POST /api/billing/webhook | excluded | authenticated by HMAC signature; bounded by webhook_id dedupe; an IP limit would throttle legitimate provider retries |

## Secrets and data handling

- `DODO_PAYMENTS_API_KEY`, `DODO_WEBHOOK_SECRET`, `CERT_SIGNING_SECRET` are
  Pages env bindings; none are logged, echoed in responses, or present in the
  client bundle. Upstream Dodo failure responses are not forwarded to clients
  (generic 502).
- All billing endpoints degrade (503 or free-tier answer) when env vars or
  migration 0005 are absent — the free app remains fully usable, satisfying
  the free-tier offline non-negotiable.
- POSTs enforce the Origin allowlist; server-to-server webhook POST is exempt
  by design (signature-authenticated).

## Residual risks / follow-ups (accepted for launch)

1. Webhook durability: if the entitlement upsert fails transiently AFTER the
   dedupe insert, a provider retry is deduped without the entitlement ever
   applying (fail-closed, never privilege-granting). Mitigation when it bites:
   reconciliation against the Dodo API (PRD risk table row 6 already plans a
   reconciliation cron).
2. `checkActionRateLimit` uses a best-effort D1 batch without serialized
   isolation; a narrow concurrent race can admit a few extra requests. Windows
   are coarse; acceptable.
3. Cert issuance wiring (writing `certificates` rows on verified track
   completion) lands with the track-completion flow; the signing/verification
   path is complete and gated ahead of it.

## Verdict

All five Phase 4 gate items close. Sign-off recorded in
`docs/security/threat-model.md`; owner actions (env provisioning, remote
migration 0005) tracked in goal.md.
