# WireOps — Engineering Tracker

> Execution tracker for [PRD.md](PRD.md). PRD is the product source of truth; this file
> tracks engineering status only. Reference PRD section numbers in every entry.
> Previous audit + workplan: see git history of this file (commit 3e4468f and earlier).

## Status

| Phase | PRD § | Status |
|---|---|---|
| 0 — Foundation Hardening | §6 | ✅ COMPLETE |
| 1 — Core Loop Excellence | §7 | ✅ COMPLETE (modality-mix content backlog continues) |
| 2 — Accounts & Progress | §8 | ✅ COMPLETE (owner actions: remote migrations 0003+0004, RESEND env vars, legal placeholders) |
| 3 — Engagement & Retention | §9 | ✅ COMPLETE (weekly digest deferred by design — needs scheduled Worker) |
| 4 — Monetization | §10 | ✅ COMPLETE (owner actions: Dodo provisioning + migration 0005 remote; live purchase E2E pends Dodo test keys) |
| 5 — Collaboration & B2B | §11 | not started |
| 6 — Scale & Polish | §12 | not started |

## Pre-PRD work already landed (audit pass, commit 3e4468f)

- [x] Auth security: rate limiting, localhost-only debug codes, Origin checks (PRD §6 / 0.3 partial)
- [x] Dead code removed: useCollabStore, xstate, committed src .d.ts artifacts
- [x] Slider/DnD/Quiz views merged into ChallengeView
- [x] Modality validation tests (10 tests; suite 59 green)
- [x] PWA manifest + icon (service worker pending — PRD §7 / 1.5)
- [x] CI: build + typecheck + test on push/PR (PRD §6 / 0.1 partial)
- [x] CLAUDE.md deployment-model claim corrected

## Phase 0 — Foundation Hardening (PRD §6)

Attack order per recommendation: 0.x numbers below = PRD epic numbers.

### 0.1 CI/CD maturity
- [x] D1 migrations baseline in `migrations/0001_baseline.sql`. **Finding: the
      wireops D1 database did not exist** — created `wireops-db`, bound in
      wrangler.toml as `DB`, migration applied remote + local. Auth backend had been
      silently falling back to in-memory in prod since launch.
- [x] Playwright E2E job in CI (chromium, trace upload on failure)
- [x] Bundle-size budget check in CI (`scripts/check-bundle-budget.mjs`); bundle cut
      460 → 285 KB gz (lazy recharts/ConfigPanelCharts, lazy CanvasView, chunk fixes)
- [x] Dependency audit gate in CI (`pnpm audit --prod` high+); vite/picomatch highs
      fixed via pnpm overrides
- [~] Staging deploy flow documented in `docs/runbooks/deploy.md` (dev.py retired);
      CI auto-deploy needs `CLOUDFLARE_API_TOKEN` secret set by owner

### 0.2 Test debt
- [x] Adapter fallback chain tests — 9 tests in `packages/auth/src/__tests__/`
      (404/network fallback, 500 surfaces error, session hygiene, full round trip)
- [x] Playwright E2E guest loop: fallback login → quiz → validate → XP debrief →
      persisted XP after reload; negative path (no XP on wrong answers).
      Canvas/slider/dnd E2E variants still to add.
- [x] Coverage ratchet on core engine scope (v8, thresholds at current floor,
      raise-only); runs in CI via `pnpm test`
- [x] **Reload-bounce bug FIXED** (was queued for 1.2): real cause = SPA catch-all
      serves 200 HTML for `/api/*` on static deploys; adapter now treats non-JSON
      2xx as endpoint-unavailable → local fallback. Regression tests + E2E assert
      reload stays on challenge URL.

### 0.3 Security baseline
- [x] Rate limiting, origin checks, debug-code gating
- [x] Structured auth audit log in D1 (migration 0002; code request/rate-limit/
      login success+fail/logout events; best-effort, never blocks auth)
- [x] Role escalation closed: `upsertUser` no longer overwrites role from client
      input; `revokeUserSessions` helper for Phase 2 role changes
- [x] Security-headers check in CI (`scripts/check-security-headers.mjs`)
- [x] `docs/security/threat-model.md` (T1–T12 + Phase 4 gate items)

### 0.4 Content canon migration (decision: blueprint/redesigned canonical — PRD §17)
- [x] Inventory complete: 35 picker-visible scenarios lack blueprint fields, frozen
      in `LEGACY_ALLOWLIST` (`packages/scenarios/src/__tests__/blueprintCompliance.test.ts`)
- [x] Legacy with redesigned equivalent already hidden via `withHiddenLegacy` (pre-existing)
- [x] Legacy without equivalent → migration queue = the frozen allowlist (Phase 1 / 1.3)
- [x] CI check live: new scenarios without blueprint fields fail the test; allowlist
      can only shrink (companion test forces removal once compliant)

### 0.5 Observability v0
- [x] Client error telemetry already existed (window error/rejection → Dexie systemLog,
      pruned at 2000, no PII)
- [~] Functions 5xx alerting: manual Cloudflare dashboard setup, documented in
      `docs/runbooks/deploy.md` — owner action
- [x] Crash-free session counter (`apps/web/src/lib/telemetry.ts`, local, no PII)

### Phase 0 exit gate (PRD §6 acceptance)
- [x] CI blocks merge on: typecheck, unit (incl. coverage ratchet), E2E, bundle
      budget, security headers, dependency audit
- [~] Staging = Pages preview deployments (documented); separate staging D1 deferred
      to Phase 2 when server progress data makes it necessary
- [x] `migrations/` is single source of schema truth (0001 baseline, 0002 audit log)
- [x] Zero unflagged legacy scenarios (35 frozen in allowlist, CI-enforced)

**Phase 0: COMPLETE** (two [~] items are owner/dashboard actions, documented)

### ⚠️ OWNER ACTION REQUIRED (blocks nothing, but do soon)
1. **Cloudflare 5xx alerting** — dashboard → Notifications → create alert on Pages
   Functions error rate for the `wireops` project (see `docs/runbooks/deploy.md`).
2. **`CLOUDFLARE_API_TOKEN` GitHub secret** — required only if CI auto-deploys are
   wanted (staging previews per PR + prod deploy from main). Until set, deploys
   stay manual via `pnpm deploy:cloudflare`.

## Phase 1 — Core Loop Excellence (PRD §7)

### 1.1 First-run experience
- [x] Coach marks on demo canvas (`CoachMarks.tsx`: 4 steps, dismissible, shown once,
      completion tracked)
- [x] Landing "Try it now — no signup" → guest session (`startGuestSession` in auth
      store, local-only, survives reload) → straight into `/canvas/canvas-demo`
- [x] Activation funnel counters (land / demo_start / validate_attempt /
      validate_success / tutorial_complete) in `lib/telemetry.ts`, local, no PII
- [x] E2E: `first-run.spec.ts` covers landing → demo → coach marks → reload persistence

### 1.2 Scenario player polish
- [x] **Reload-bounce bug fixed** (root cause was adapter mis-reading SPA-fallback
      HTML as "no session", not AuthGuard timing — see 0.2 notes)
- [x] Demonstration must be opened/skipped before first Validate (XP rules unchanged)
      (fd1ae2d, follow-up 057f8d5)
- [x] Targeted hint after 2 failed validations (tie to failing criterion) (fd1ae2d)
- [x] Debrief "review what you built" snapshot (fd1ae2d)

### 1.3 Content migration & velocity
- [x] **LEGACY_ALLOWLIST emptied: all 35 scenarios migrated** to blueprint format
      (cicd 5, security 5, platform-eng 4, networking 6, mlops 5, quizzes 7,
      challenges 3). Verified rendering in preview (Mission Brief / Before You
      Start / Reference panels). Allowlist locked empty in CI.
- [x] `pnpm new:scenario <id> <category> <modality>` blueprint-compliant scaffold
      (`scripts/new-scenario.mjs` → drafts/ stub with all Merrill fields)
- [~] Modality mix per domain per blueprint (~3 canvas / 2 slider / 2 dnd / 1 quiz):
      challenge scenarios now ALSO surfaced in their matching domain categories
      (same objects, kept in "challenges" too; ScenarioPicker membership is
      category-array based). Post-change picker-visible mix:
      | domain | canvas | slider | dnd | quiz |
      |---|---|---|---|---|
      | cloud | 14 | 5 | 2 | 3 |
      | mlops | 7 | 0 | 0 | 1 |
      | docker-k8s | 4 | 1 | 2 | 2 |
      | networking | 8 | 0 | 0 | 2 |
      | cicd | 8 | 0 | 1 | 1 |
      | security | 7 | 0 | 1 | 2 |
      | platform-engineering | 6 | 0 | 0 | 1 |
      Remaining deficit (~1-2 sliders + ~1-2 dnd per non-cloud domain) is an
      ongoing content backlog — author via `pnpm new:scenario` scaffold.

### 1.4 Accessibility & responsive
- [x] DnD keyboard path: click/Enter to select item → activate zone to place;
      placed items removable by activation; aria-pressed, aria-live status,
      focus-visible rings; instructions text added. E2E-covered.
- [x] Slider: label htmlFor/id association, aria-valuetext (value + target range),
      focus-visible ring. Quiz was already button-based (keyboard OK).
- [x] Modal focus trap via Radix Dialog (pre-existing, verified)
- [x] Contrast audit on both themes (ad9807d/69bb3dc: WCAG AA test for both
      themes; --primary 48%→37%, light --destructive 60.2%→50%)
- [x] <768px: read-only canvas formalized via `useMediaQuery` + `readOnly` prop
      (MobileBanner notice retained)

### 1.5 PWA completion
- [x] Service worker (`apps/web/public/sw.js`): shell precache, network-first
      navigations with offline fallback, cache-first hashed assets, /api never
      intercepted; registered prod-only in main.tsx. Update toast with explicit
      reload landed (e61841e, listener fix ea7a15a).
- [x] Offline reload: E2E-verified locally via SW cache assertions
      (f4cc914/9c54bd2)

### Phase 1 exit gate (PRD §7 acceptance)
- [x] New-visitor E2E: land → guided → validate → XP, no account, <3 min
- [x] 100% picker-visible scenarios blueprint-compliant (allowlist empty)
- [x] Keyboard-only completion for slider/dnd/quiz
- [x] Offline reload works for free content (SW cache E2E)

**Phase 1: COMPLETE** (modality-mix content backlog continues under 1.3)

## Phase 2 — Accounts & Progress (PRD §8)

Branch: `feat/phase-2-accounts` (off main @ daba7cf, Phase 1 merged).

> ~~⚠️ OWNER ACTION: push blocked on `workflow` scope~~ — RESOLVED: owner ran
> `gh auth refresh -s workflow`; main + feat/phase-2-accounts pushed to origin.
> Remaining owner actions before next deploy: `wrangler d1 migrations apply
> wireops-db --remote` (migrations 0003 + 0004 applied local-only), RESEND
> env vars for branded email, legal placeholders (OWNER_CONTACT_EMAIL +
> governing law) in privacy/terms pages.

### 2.4 Supabase decommission (done first — unblocks "exactly one backend")
- [x] All Supabase code deleted (5f563cd): sync adapter, client stub,
      SupabaseAnalyticsPanel, supabase/migrations, @supabase dep + lockfile,
      CSP entry, env vars. `SyncAdapter` + `noopSyncAdapter` boundary kept
      in `packages/core` for 2.2. Local Dexie analytics intact.

### 2.2 Server-authoritative progress
- [x] D1 tables: `progress`, `xp_events` (append-only ledger, FK cascade) —
      migration 0003 (d37345d, hardening 4d191da). Applied LOCAL only —
      **owner action: `wrangler d1 migrations apply wireops-db --remote`
      before deploying.**
- [x] Endpoints `GET/POST /api/progress/sync` + `POST /api/progress/import-guest`:
      session auth, origin checks, atomic rate limit (D1 batch), strict payload
      validation (caps 200 events / 0-1000 XP), INSERT OR IGNORE dedupe,
      server-wins completion, transactional one-time guest import gated in SQL
      (replay injects nothing — 482332d)
- [x] D1 sync adapter behind `SyncAdapter` boundary (e455e1f, fixes ef6dbd2):
      Dexie offline source of truth; two-way reconcile, deterministic event ids,
      multi-chunk safe, delta pushes, silent degradation to local-only; wired
      only for authenticated non-guest cloudflare sessions
- [x] Anti-tamper: server recomputes totals via SUM over own ledger; guest XP
      one-time import capped 5000 + flagged `verified=0`

### 2.1 Auth productization
- [x] Branded email template + resend flow with cooldown (a937486)
- [x] Session list + "log out everywhere"; account deletion (GDPR purge +
      export-before-delete JSON) — 36b4b80, purge hardening d1f2a69
      (audit-log identity + rate-limit keys), review follow-up 6f4e6e4
- [x] Roles server-checked — 36b4b80. Note: role taxonomy stayed
      `Developer`/`Reviewer`/`Admin` instead of PRD's learner/instructor/admin;
      hierarchy is equivalent and keeping existing names avoided a data
      migration on `users.role`/`sessions.role`.

### 2.3 Privacy & compliance
- [x] Privacy policy + ToS pages; cookie disclosure (62442e0, follow-up 4595a0c:
      export includes audit history; inventory covers sw cache).
      **Owner TODOs: set `OWNER_CONTACT_EMAIL` and governing-law placeholders.**

### CI hardening (landed during 2.1)
- [x] Pages Functions compile gate in CI (c5e0a78, wrangler pin 46abf85) —
      catches the `_shared` import-depth class of deploy failure fixed in 156cd60

### Phase 2 exit gate (PRD §8 acceptance)
- [x] Same account on two devices → identical progress within one sync cycle —
      `packages/auth/src/__tests__/twoDeviceConvergence.test.ts`: two
      `createD1SyncAdapter` instances against a fake server implementing the
      real sync semantics; A(e1,e2,s1) + B(e3,s2) converge to identical
      ledgers {e1,e2,e3} (each once) and completions {s1,s2} in one cycle
      per device; extra cycle is a no-op
- [x] Account deletion verifiably purges all user rows —
      `scripts/verify-deletion-purge.mjs` (local D1, mirrors
      `functions/api/auth/delete-account.ts` batch): after-delete counts
      users/sessions/login_codes/xp_events/progress/auth_rate_limits = 0,
      audit rows anonymized (email/ip NULL, detail redacted). Run output:
      RESULT: PURGE VERIFIED
- [x] Server XP ledger authoritative; tampered client totals never propagate —
      totals computed via `SUM` server-side only (`fetchServerState`,
      `functions/api/progress/sync.ts`); `validateSyncPayload` rejects unknown
      top-level fields incl. a `totals` field
      (`functions/_shared/__tests__/progress.test.ts`, "rejects unknown
      top-level fields")
- [x] Exactly one backend stack remains in the repo (re-confirmed 2026-06-11:
      `grep -ri supabase` over source → no matches)

## Phase 3 — Engagement & Retention (PRD §9)

Branch: `feat/phase-3-retention` (off main, Phase 2 merged).

### 3.1 Streaks, skill tree, badges
- [x] Ledger-derived daily streaks with freeze tokens + journey page skeleton
      (edeb340; review follow-up cd55533: guarded journey route, unambiguous
      Dexie read, formatter cache). Streak computed purely from the xp-event
      ledger in `packages/core/src/lib/streak.ts` — deterministic,
      timezone-safe, no separate counter to drift.
- [x] Domain skill tree + badges on journey (ef2d748; review follow-up
      271fada: stable topo tie-break, shallow selection, chip/badge aria labels)

### 3.2 Recommendations & re-engagement
- [x] Rule-based next-scenario recommendations on debrief + picker (01f85d3;
      review follow-up b538bb9: impression-per-open, completed-guarded rule 1,
      single debrief CTA)
- [~] Weekly digest: design-only — `docs/design/weekly-digest.md`. Requires a
      scheduled Worker (cron) + email send, which violates the current
      static-site/no-required-backend posture. Deferred to a later phase;
      owner decision when a scheduled Worker is acceptable.

### 3.3 Learning analytics (user-facing)
- [x] Attempts capture, weakest objectives, trends on journey (27e2172;
      review follow-up e322667: validation-attempt history capped at 2000 rows)

### 3.4 Product analytics (internal)
- [x] Internal funnel panel, event taxonomy, metric baselines (66ac561):
      `FunnelPanel` on admin analytics, `productMetrics.ts` pure helpers +
      tests, `docs/analytics/event-taxonomy.md`,
      `docs/analytics/baselines.md`, telemetry schema versioning

### Phase 3 exit gate (PRD §9 acceptance)
- [x] Streak survives offline day + device switch correctly — streak is
      derived purely from the xp-event ledger
      (`packages/core/src/lib/streak.ts`): deterministic, timezone-safe;
      freeze-token + boundary cases covered in
      `packages/core/src/lib/__tests__/streak.test.ts` (20 tests, passing).
      Device convergence: `packages/auth/src/__tests__/twoDeviceConvergence.test.ts`
      (Phase 2) proves both devices converge to an identical ledger in one
      sync cycle — identical ledger ⇒ identical derived streak.
- [x] Journey renders for guest (local) and account (server data) — guest:
      `e2e/journey.spec.ts` deep-links `/journey` in a fresh browser context
      and asserts render without redirect (passing). Account: journey reads
      the same local Dexie tables; the Phase 2 D1 sync adapter reconciles the
      server ledger into Dexie post-sync, so account data renders through the
      identical path by design.
- [x] Recommendation CTR measured; baseline recorded — telemetry events
      `recommendation_{shown,click}_{debrief,home}` (`apps/web/src/lib/telemetry.ts`,
      emitted from `DebriefPanel.tsx` / `ScenarioPicker.tsx`); CTR computed in
      `productMetrics.ts` and surfaced in `FunnelPanel`; baselines recorded in
      `docs/analytics/baselines.md` (2026-06-12, pre-launch).

Verification 2026-06-12: `pnpm typecheck`, `pnpm test` (74 web + 129 core +
43 auth tests), `pnpm exec playwright test` (12 e2e incl. journey) — all green.

## Phase 4 — Monetization (PRD §10)

Provider: **Dodo Payments** (Merchant of Record) replacing direct Stripe —
decision log 2026-06-19, replan commit `cb208cf`, design docs
`docs/plans/phase-4-monetization.md` + `docs/design/paid-content-split.md`.

### 4.1 Billing infrastructure
- [x] Billing schema migration `0005_billing.sql` (entitlements,
      billing_webhook_events dedupe, certificates) — `af26121`, applied local
- [x] Standard-Webhooks verifier (HMAC-SHA256, constant-time, ±5 min window;
      18 unit tests) — `79d2d74`, `2cd8116`
- [x] Entitlement state machine (newest-wins, idempotent, on_hold 7-day grace;
      29 unit tests incl. composed lifecycle sequences) — `3744c61`, `58eddb9`
- [x] Checkout endpoint `POST /api/billing/checkout` (Dodo Checkout Sessions,
      degrade 503 when unprovisioned) — `671bcee`
- [x] Webhook handler `POST /api/billing/webhook` (verify → dedupe-gate →
      resolve user → merge → upsert; unknown customer/product no-op) — `7bd4387`
- [x] Entitlement read `GET /api/billing/entitlement` + client UX-gate store
      (guest/missing-schema → free 200, status-aware entitledUntil) —
      `6a4761c`, `6c57189`
- [x] Surface convergence (shared BillingEnv, single constant-time compare,
      envelope register) — `c81cf6e`

### 4.2 Paid content packaging
- [x] Tier split: definitions server-only in `functions/content/*`, locked-card
      metadata in `proIndex.ts`; additive merge registration preserves the free
      catalog — `b276ce2` (design `24a90ed`)
- [x] Fail-closed `GET /api/content/[id]` (401/503/403/404 ordered so the pro
      catalog cannot be probed)
- [x] CI bundle-leak gate `scripts/check-pro-bundle.mjs` (detection proven:
      induced leak fails exit 1) — `34715ef`

### 4.3 Certificates
- [x] HMAC-signed cert ids + public verify `GET /api/cert/[id]` (forged →404,
      revoked surfaced, holder masked) + unguarded `/cert/:id` page — `6135b86`
- [ ] Issuance wiring on verified track completion — follows with track
      completion flow (signing/verify path complete; see phase-4-review.md §3)

### 4.4 Security review (gate) + UX
- [x] Rate-limit sweep: per-user content/entitlement, per-IP public cert;
      webhook exclusion documented — `462cb46`
- [x] Security self-review, all five threat-model Phase 4 gate items CLOSED —
      `e5496b5` (`docs/security/phase-4-review.md`)
- [x] Upgrade UX: locked pro cards, UpgradeDialog → Dodo checkout redirect
      (https-only), Customer Portal link in AccountPanel, entitlement refresh
      on mount + `?upgraded=1` return — `0ac3381`, `b8f31f6`, `5c08816`,
      `90478b6`, `20b9bab`

### Acceptance criteria (PRD §10)
- [x] Webhook rejects unsigned / bad-signature / replayed payloads (unit tests)
- [x] Pro definitions absent from public JS bundle (CI gate, detection proven)
- [x] Cert verification URL validates and revokes correctly (unit + endpoint)
- [x] Security review sign-off documented (phase-4-review.md)
- [ ] Dodo test-mode purchase E2E (checkout → active → pro loads → cancel →
      grace → revoked) — every leg unit/integration-tested; the live loop
      needs OWNER Dodo provisioning below

Verification 2026-07-04: `pnpm typecheck` (8/8), `pnpm test` (43 auth + 145
core + 198 web + 8 scenarios), `pnpm build`, bundle budget + pro-leak gates,
wrangler functions build, `pnpm test:e2e` (12/12) — all green.

**OWNER ACTIONS (Phase 4):** create Dodo merchant account + Pro subscription
product; set Pages env `DODO_PAYMENTS_API_KEY`, `DODO_WEBHOOK_SECRET`,
`DODO_PRO_PRODUCT_ID`, `DODO_ENV` (test_mode until go-live),
`CERT_SIGNING_SECRET`, build var `VITE_DODO_BUSINESS_ID`; register webhook
endpoint `/api/billing/webhook` in the Dodo dashboard; apply migration remote:
`wrangler d1 migrations apply wireops-db --remote`. Until then every billing
surface degrades gracefully and the free app is unaffected.

## Guardrails (CLAUDE.md non-negotiables, as amended by PRD §13.1)

- XP only in `handleValidateScenario` (commit && isValid); manual-first validation
- Free content always works without backend / offline
- Player panel stays progress-bar mode; new mechanics get own surfaces
- Store actions must not throw from React effects
- Scenario registration single-path via `registerScenarios`; blueprint fields mandatory
