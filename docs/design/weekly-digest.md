# Weekly Email Digest — Design (PRD 3.2, NOT built this phase)

Status: DESIGN ONLY. Cloudflare Pages Functions do not support cron triggers,
so the digest cannot ship inside `apps/web/functions/`. It requires a separate
scheduled Worker plus an email provider — an infra/ownership decision deferred
to a later phase.

## Goal

Once a week, send opted-in users a short email: current streak, scenarios
completed this week, badges earned, and one recommended next scenario (reusing
`recommendNext` from `@wireops/core` against their synced progress).

## Trigger architecture options

### Option A (recommended): scheduled Worker + D1 + Resend
- A dedicated Worker (separate from the Pages project) with a
  `[triggers] crons = ["0 9 * * MON"]` schedule.
- Bind the SAME D1 database the Pages Functions use (`database_id` shared in
  the Worker's wrangler.toml).
- Worker queries opted-in users with synced progress, computes per-user digest
  payloads server-side, and sends via Resend's REST API (`RESEND_API_KEY` as a
  Worker secret — never in the client bundle).
- Batch with cursor pagination (e.g. 100 users/invocation) and re-enqueue via
  Queues or a `digest_cursor` row if the user base outgrows the 30s CPU limit.

### Option B: external scheduler hitting a protected Pages Function
- GitHub Actions cron (or any external scheduler) POSTs to
  `/api/digest/run` with a shared-secret header.
- Pros: no new Worker. Cons: secret management, no Cloudflare-native retry,
  the "backend optional" guarantee makes this endpoint awkward, and Pages
  Function invocation limits apply. Not recommended.

### Option C: Durable Object alarms
- Overkill for a weekly batch job; alarms are per-object and add state
  management for no benefit here. Rejected.

## Data model: `digest_opt_in`

Add to the D1 `users` table (new migration, additive only):

```sql
ALTER TABLE users ADD COLUMN digest_opt_in INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN digest_unsub_token TEXT; -- random 32-byte hex
```

- Default 0: strictly opt-in (no pre-checked boxes — GDPR/ePrivacy).
- Opt-in toggled from a signed-in settings surface via a new
  `/api/profile/digest` endpoint (origin-checked like existing routes).
- The local fallback adapter ignores the flag — digest only exists for
  D1-backed accounts, preserving the "app works without backend" rule.

## Unsubscribe (REQUIRED before any send)

- Every email MUST contain a one-click unsubscribe link:
  `/api/digest/unsubscribe?token=<digest_unsub_token>` — no login required,
  sets `digest_opt_in = 0`, rotates the token.
- Include `List-Unsubscribe` and `List-Unsubscribe-Post: List-Unsubscribe=One-Click`
  headers (Gmail/Yahoo bulk-sender requirements).

## GDPR / privacy notes

- Lawful basis: consent (explicit opt-in, timestamp it: `digest_opt_in_at`).
- Email content derives only from data the user already synced; no tracking
  pixels, no third-party analytics in the email.
- Account deletion (existing purge flow) must also remove digest columns —
  covered automatically if columns live on `users`.
- Resend acts as a processor; note it in the privacy policy before launch.

## Recommendation telemetry baseline (shipped this phase)

Click-through is measurable locally via the funnel counters in
`apps/web/src/lib/telemetry.ts` (localStorage key `wireops-telemetry-funnel`):
`recommendation_shown_debrief` / `recommendation_click_debrief` and
`recommendation_shown_home` / `recommendation_click_home`. Per-surface CTR =
click / shown. Baseline before this feature is 0 for all four counters; read
current values with `funnelSnapshot()`.

## Open decisions for the owner

1. Provider: Resend vs Cloudflare Email Workers (send support is limited) —
   Resend recommended.
2. Worker repo location: same monorepo (`apps/digest-worker/`) vs separate.
3. Send window/timezone strategy (single UTC send is fine for v1).
