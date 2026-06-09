# WireOps — Engineering Tracker

> Execution tracker for [PRD.md](PRD.md). PRD is the product source of truth; this file
> tracks engineering status only. Reference PRD section numbers in every entry.
> Previous audit + workplan: see git history of this file (commit 3e4468f and earlier).

## Status

| Phase | PRD § | Status |
|---|---|---|
| 0 — Foundation Hardening | §6 | IN PROGRESS |
| 1 — Core Loop Excellence | §7 | not started |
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
- [ ] D1 migrations as versioned SQL in `migrations/`; baseline captures current prod
      schema incl. `auth_rate_limits`; applied via wrangler in CI  ← **FIRST: riskiest unknown**
- [ ] Playwright E2E job in CI
- [ ] Bundle-size budget check (initial JS ≤ 350 KB gzip)
- [ ] Dependency audit gate (fail on high/critical in shipped deps)
- [ ] Staging deploy per PR (Pages preview); prod deploy from main only; retire `dev.py deploy`

### 0.2 Test debt
- [ ] Adapter fallback chain tests (cloudflare → inMemory on endpoint-unavailable)
- [ ] Playwright E2E: guest loop — load scenario → solve (one per modality) → validate
      → XP → reload persists
- [ ] Coverage reporting in CI; ratchet, never regress (target ≥ 80% engine packages)

### 0.3 Security baseline
- [x] Rate limiting, origin checks, debug-code gating
- [ ] Structured auth audit log in D1
- [ ] Session revocation on role change
- [ ] Automated security-headers check in CI
- [ ] `docs/security/threat-model.md` (hard gate before Phase 4)

### 0.4 Content canon migration (decision: blueprint/redesigned canonical — PRD §17)
- [ ] Inventory + tag every scenario `blueprint` vs `legacy`
- [ ] Legacy with redesigned equivalent → removed from picker
- [ ] Legacy without equivalent → migration queue for Phase 1
- [ ] CI check: picker-visible scenarios must have blueprint fields
      (briefing/activation/demonstration/integration)

### 0.5 Observability v0
- [ ] Client error telemetry (privacy-respecting, no PII)
- [ ] Functions 5xx alerting
- [ ] "Crash-free session" metric instrumented (baseline for PRD §3 KPIs)

### Phase 0 exit gate (PRD §6 acceptance)
- [ ] CI blocks merge on: typecheck, unit, E2E, coverage ratchet, bundle budget, audit
- [ ] Staging env with own D1 + secrets; deploy flow documented
- [ ] `migrations/` is single source of schema truth
- [ ] Zero unflagged legacy scenarios in catalog

## Guardrails (CLAUDE.md non-negotiables, as amended by PRD §13.1)

- XP only in `handleValidateScenario` (commit && isValid); manual-first validation
- Free content always works without backend / offline
- Player panel stays progress-bar mode; new mechanics get own surfaces
- Store actions must not throw from React effects
- Scenario registration single-path via `registerScenarios`; blueprint fields mandatory
