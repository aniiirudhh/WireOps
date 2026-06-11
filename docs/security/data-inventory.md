# WireOps Data Inventory (PRD 2.3)

Last reviewed: 2026-06-11. Sources: `migrations/0001`–`0004`, Dexie schema
(`packages/core/src/lib/db.ts`, db name `wireops-db`, v4), grep of `localStorage`
usage in `apps/web/src` and `packages`.

## Server side — Cloudflare D1

| Data element | Location | Purpose | Retention | PII |
|---|---|---|---|---|
| Email, role, created/updated/last_login timestamps | D1 `users` | Account identity (email is the primary key) | Until account deletion (immediate purge) | **Yes** (email) |
| Login code hash, email, expiry, attempts | D1 `login_codes` | One-time email sign-in codes (hash only, never plaintext) | Codes expire in minutes; rows purged on delete-account | Yes (email) |
| Session token hash, email, role, expiry, user_agent, created/last_seen (0004) | D1 `sessions` | Server session validation | Expire automatically; revoked/purged on logout and delete-account | Yes (email, coarse user agent) |
| Auth event, email, ip_hash, detail | D1 `auth_audit_log` (0002) | Security/abuse forensics | Kept; **email/identity anonymized on account deletion** (`delete-account.ts`) | Yes until anonymized |
| Rate-limit key + timestamp | D1 `auth_rate_limits` | Throttle code requests | Short-lived; keys purged on delete-account | Derived (hashed key) |
| XP events (user_id=email, scenario, amount) | D1 `xp_events` (0003) | Cross-device progress sync | `ON DELETE CASCADE` with user | Linked to email |
| Scenario progress (completed, attempts) | D1 `progress` (0003) | Cross-device progress sync | `ON DELETE CASCADE` with user | Linked to email |

## Client side — browser only (never leaves device for guests)

| Data element | Location | Purpose | Retention | PII |
|---|---|---|---|---|
| XP events | Dexie `wireops-db.xpEvents` | Local progress ledger | Until user clears browser data | No |
| Saved canvases | Dexie `savedCanvases` | Persist canvas designs | User-cleared | No |
| Sessions (username, sessionId) | Dexie `sessions` | Local session history | User-cleared | Username only (user-chosen) |
| Audit log (username, action) | Dexie `auditLog` | Local activity log | User-cleared | Username only |
| System log (errors) | Dexie `systemLog` | Local crash diagnostics | User-cleared | No |
| Theme | localStorage `wireops-theme` | Theme preference | User-cleared | No |
| Crash-free session counts | localStorage `wireops-telemetry-sessions` | Local-only reliability counter | User-cleared | No |
| Activation funnel counts | localStorage `wireops-telemetry-funnel` | Local-only funnel counters | User-cleared | No |
| Fallback session | localStorage `wireops-fallback-session` | Offline/no-backend auth fallback | User-cleared / cleared on logout | Username/email if signed in |
| Guest import flag | localStorage `wireops-guest-import-done:<username>` (`d1Sync.ts`) | One-time guest→account progress import marker | User-cleared | Username only |
| Zustand persisted stores | localStorage `wireops-progress`, `wireops-auth`, `wireops-scenarios` etc. | UI/progress state persistence | User-cleared | Auth store holds username/email |
| App shell + hashed assets | Cache API `wireops-v2` (service worker) | Offline support | Until SW update or user clears site data | No |

## Cookies

| Cookie | Purpose | Type | Retention |
|---|---|---|---|
| `wireops_session` (HttpOnly, set by `functions/_shared/auth.ts`) | Keep signed-in users authenticated | **Strictly necessary** — the only cookie | Session expiry / logout |

No analytics trackers, third-party cookies, ads, or fingerprinting. No cookie
banner required (no non-essential cookies).

## PII statement

PII is confined to `users.email` (and email columns in `login_codes`, `sessions`,
`auth_audit_log` plus hashed IPs). Account deletion immediately purges all user
rows and **anonymizes** audit-log identity (`apps/web/functions/api/auth/delete-account.ts`).

## Telemetry

`apps/web/src/lib/telemetry.ts` is verified **local-only and PII-free**: it
stores aggregate counters (sessions total/errored, funnel step counts) in
localStorage and sends nothing over the network.

**Future work (PRD):** post-consent, user-keyed telemetry would require a
consent UI and a server sink. Not implemented — no consent UI exists today and
none is needed for the current local-only counters.

## Email processor

Sign-in codes are delivered via **Resend** (processor receives recipient email
and the message only). Hosting: Cloudflare Pages; database: Cloudflare D1.
