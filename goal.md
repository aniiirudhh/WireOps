# WireOps — Engineering Tracker

> Execution tracker for [PRD.md](PRD.md). PRD is the product source of truth; this file
> tracks engineering status only. Reference PRD section numbers in every entry.
> Previous audit + workplan: see git history of this file (commit 3e4468f and earlier).

## Status

| Phase | PRD § | Status |
|---|---|---|
| 0 — Foundation Hardening | §6 | IN PROGRESS |
| 1 — Core Loop Excellence | §7 | IN PROGRESS |
| 2 — Accounts & Progress | §8 | not started |
| 3 — Engagement & Retention | §9 | not started |
| 4 — Monetization | §10 | not started |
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
- [ ] Bundle-size budget check (initial JS ≤ 350 KB gzip)
- [ ] Dependency audit gate (fail on high/critical in shipped deps)
- [ ] Staging deploy per PR (Pages preview); prod deploy from main only; retire `dev.py deploy`

### 0.2 Test debt
- [x] Adapter fallback chain tests — 9 tests in `packages/auth/src/__tests__/`
      (404/network fallback, 500 surfaces error, session hygiene, full round trip)
- [x] Playwright E2E guest loop: fallback login → quiz → validate → XP debrief →
      persisted XP after reload; negative path (no XP on wrong answers).
      Canvas/slider/dnd E2E variants still to add.
- [ ] Coverage reporting in CI; ratchet, never regress (target ≥ 80% engine packages)
- **Bug found:** reloading a challenge URL bounces to landing — AuthGuard redirects
  before auth store rehydrates. → Phase 1 backlog (1.2).

### 0.3 Security baseline
- [x] Rate limiting, origin checks, debug-code gating
- [ ] Structured auth audit log in D1
- [ ] Session revocation on role change
- [ ] Automated security-headers check in CI
- [ ] `docs/security/threat-model.md` (hard gate before Phase 4)

### 0.4 Content canon migration (decision: blueprint/redesigned canonical — PRD §17)
- [x] Inventory complete: 35 picker-visible scenarios lack blueprint fields, frozen
      in `LEGACY_ALLOWLIST` (`packages/scenarios/src/__tests__/blueprintCompliance.test.ts`)
- [x] Legacy with redesigned equivalent already hidden via `withHiddenLegacy` (pre-existing)
- [x] Legacy without equivalent → migration queue = the frozen allowlist (Phase 1 / 1.3)
- [x] CI check live: new scenarios without blueprint fields fail the test; allowlist
      can only shrink (companion test forces removal once compliant)

### 0.5 Observability v0
- [ ] Client error telemetry (privacy-respecting, no PII)
- [ ] Functions 5xx alerting
- [ ] "Crash-free session" metric instrumented (baseline for PRD §3 KPIs)

### Phase 0 exit gate (PRD §6 acceptance)
- [ ] CI blocks merge on: typecheck, unit, E2E, coverage ratchet, bundle budget, audit
- [ ] Staging env with own D1 + secrets; deploy flow documented
- [ ] `migrations/` is single source of schema truth
- [ ] Zero unflagged legacy scenarios in catalog

## Phase 1 — Core Loop Excellence (PRD §7)

### 1.1 First-run experience
- [ ] Guided first scenario with coach marks (extends canvas-demo auto-load)
- [ ] Landing "Try it now" → straight into guided scenario
- [ ] Activation funnel instrumented (land → start → validate)

### 1.2 Scenario player polish
- [ ] **Fix reload-bounce bug:** AuthGuard redirects before auth store rehydrates
      (found in 0.2 E2E) — wait for hydration before redirecting
- [ ] Demonstration must be opened/skipped before first Validate (XP rules unchanged)
- [ ] Targeted hint after 2 failed validations (tie to failing criterion)
- [ ] Debrief "review what you built" snapshot

### 1.3 Content migration & velocity
- [ ] Burn down LEGACY_ALLOWLIST (35 scenarios) — migrate or retire each
- [ ] `pnpm new:scenario` blueprint-compliant scaffold generator
- [ ] Modality mix per domain per blueprint (~3 canvas / 2 slider / 2 dnd / 1 quiz)

### 1.4 Accessibility & responsive
- [ ] WCAG 2.1 AA pass on player + picker (keyboard slider/dnd/quiz, focus mgmt, contrast)
- [ ] <768px defined behavior (canvas read-only notice formalized)

### 1.5 PWA completion
- [ ] Service worker: precache app shell, stale-while-revalidate, update toast
- [ ] Offline reload works for free content

### Phase 1 exit gate (PRD §7 acceptance)
- [ ] New-visitor E2E: land → guided → validate → XP, no account, <3 min
- [ ] 100% picker-visible scenarios blueprint-compliant (allowlist empty)
- [ ] Keyboard-only completion for slider/dnd/quiz
- [ ] Offline reload works for free content

## Guardrails (CLAUDE.md non-negotiables, as amended by PRD §13.1)

- XP only in `handleValidateScenario` (commit && isValid); manual-first validation
- Free content always works without backend / offline
- Player panel stays progress-bar mode; new mechanics get own surfaces
- Store actions must not throw from React effects
- Scenario registration single-path via `registerScenarios`; blueprint fields mandatory
