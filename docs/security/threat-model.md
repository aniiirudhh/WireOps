# WireOps Threat Model

> PRD section 6, epic 0.3. Hard gate: must be reviewed/refreshed before Phase 4
> (payments) ships. Last updated: 2026-07-04 (Phase 4 gate review).

## System overview

- **Client:** static SPA (Cloudflare Pages). All free-tier state local
  (Zustand + Dexie + localStorage).
- **Backend:** Cloudflare Pages Functions (`apps/web/functions`) + D1.
  Email-code auth via Resend. Session = opaque 256-bit token, SHA-256 hash stored,
  HttpOnly/SameSite=Lax cookie.
- **Trust boundary:** everything in the browser is untrusted. D1 rows and Functions
  env bindings are trusted.

## Assets

| Asset | Value | Where |
|---|---|---|
| User email addresses | PII | D1 `users`, `login_codes`, `sessions`, audit log |
| Session tokens | account access | cookie (raw), D1 (hashed) |
| Login codes | account access | email in transit, D1 (hashed) |
| RESEND_API_KEY | email-sending abuse | CF env binding |
| XP/progress | low (cosmetic, free tier) | localStorage/Dexie |

## Threats & mitigations (STRIDE-ish)

| # | Threat | Vector | Mitigation | Status |
|---|---|---|---|---|
| T1 | Email bombing / D1 spam | unauthenticated `request-code` | Rate limit 3/10min per email, 10/10min per IP (`auth_rate_limits`) | ✅ |
| T2 | Login-code brute force | `verify-code` retries | 8-attempt cap per code, 10-min TTL, single-use, hashed at rest | ✅ |
| T3 | Debug code leak in prod | `AUTH_DEBUG_CODES`/stub env in prod | Debug delivery only honored on localhost hostname | ✅ |
| T4 | CSRF on auth POSTs | cross-origin credentialed fetch | Origin/host check on all auth POSTs + SameSite=Lax | ✅ |
| T5 | Role self-escalation | re-request code with `role: "Admin"` | Role set once at signup, never updated from client input | ✅ |
| T6 | Session theft via XSS | injected script reads cookie | HttpOnly cookie; no HTML-injection sinks in app; CSP via `_headers` | ✅ |
| T7 | Session fixation/replay | stolen token reuse | Tokens random 256-bit, hashed at rest, expiry + revocation (`revoked_at`, `revokeUserSessions`) | ✅ |
| T8 | Tampered local XP | devtools localStorage edit | Clamped on hydrate; XP is cosmetic in free tier; server-authoritative ledger planned Phase 2 | ✅ (accepted residual) |
| T9 | Admin panel exposure | client-side role gate | "Admin" is cosmetic by decision (PRD §17); no privileged server endpoints exist | ✅ (accepted) |
| T10 | Supply chain (deps) | malicious/vulnerable packages | CI `pnpm audit --prod` high+ gate; pinned versions; pnpm overrides | ✅ |
| T11 | Secrets in repo | committed keys | None present; secrets only in CF bindings; review per release | ✅ (process) |
| T12 | Clickjacking | iframe embedding | CSP `frame-ancestors 'none'` + COOP, CI-checked | ✅ |

## Open items (must close before Phase 4)

- [x] Dodo Payments webhook forgery / replay (Standard-Webhooks HMAC-SHA256 verify of
      `webhook-id`/`webhook-timestamp`/`webhook-signature` + timestamp window + idempotency on `webhook-id`) — CLOSED 2026-07-04, see docs/security/phase-4-review.md item 1
- [x] Entitlement bypass: paid scenario definitions must be server-served, never
      bundled — CLOSED 2026-07-04: functions/content split + check-pro-bundle.mjs CI gate, see phase-4-review.md item 2
- [x] Certificate forgery: HMAC-signed cert IDs, public verification endpoint — CLOSED 2026-07-04, see phase-4-review.md item 3
- [x] IDOR on progress endpoints once server progress exists — CLOSED in Phase 2 (session-email keying, server-authoritative sync); re-verified for billing endpoints in phase-4-review.md item 4
- [x] GDPR deletion flow (purge users/sessions/codes/audit rows by email) — CLOSED in Phase 2 (delete-account batch purge + scripts/verify-deletion-purge.mjs)
- [ ] Edu/minor consent flow — Phase 5

## Review cadence

- Refresh this document whenever auth, payments, or realtime surfaces change.
- Full re-review gate before Phase 4 launch (PRD §10.4).
