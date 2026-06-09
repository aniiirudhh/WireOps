# WireOps — Critical Product Audit & Override Goal (2026-06-10)

> Replaces prior hardening checklist. This is an honest, critical assessment of WireOps
> as a finished product: what it is, what's broken, what's bloated, and what must change.
> CLAUDE.md non-negotiables remain in force.

---

## 1. Verdict (TL;DR)

WireOps is a well-engineered **prototype**, not a finished product. The core loop
(pick scenario → interact via modality → validate → earn XP) works and the validation
pipeline is clean. But the project has three structural problems:

1. **Identity contradiction** — docs say "pure static, zero backend" while
   `apps/web/functions/` ships a full Cloudflare Pages Functions auth backend (D1,
   sessions, email codes). The product is neither honestly static nor a real
   multi-user platform. Pick one.
2. **Content breadth over depth** — ~60% of the 18k LOC is declarative scenario data
   across 20+ category files, but only ~4 test files cover the engine. Content has
   outpaced the platform that delivers it.
3. **Half-built features carried as live code** — collab store, xstate scene machine,
   admin analytics — none reachable or valuable to an end user today.

It is not yet a product someone would return to daily. It is a strong engine plus a
content library plus several abandoned side quests.

---

## 2. Security Findings

### Real issues (fix)
- **S1 — No rate limiting on `/api/auth/request-code`.** Any caller can spam
  arbitrary emails → email bombing via Resend + unbounded D1 `login_codes` rows.
  Code-verify has an 8-attempt cap, but code-request has none. Add per-email and
  per-IP throttling (D1 count in window or Turnstile) before this endpoint is live.
- **S2 — `AUTH_DEBUG_CODES` / `AUTH_EMAIL_MODE=stub` returns the login code in the
  HTTP response.** One misconfigured env var in prod = full auth bypass. Gate debug
  delivery on a non-production check, not just an env flag.
- **S3 — No CSRF token on auth POSTs.** SameSite=Lax mitigates most of it, but the
  endpoints accept any origin's fetch with credentials. Add Origin/Referer check.
- **S4 — Admin gating is client-only.** `AdminGuard` checks `role` from a
  localStorage-restorable store; the Supabase analytics panel trusts the anon key +
  client role. Anyone can self-grant Admin in devtools. Server-side RLS or accept
  that "admin" is cosmetic and label it so.

### Acceptable (documented, keep)
- localStorage XP/session tampering: clamped on hydrate; stakes are cosmetic XP. Fine.
- No XSS sinks (`dangerouslySetInnerHTML`/`innerHTML`/`eval` absent); shared scenes
  decode through `scenePayloadSchema.safeParse`. Good.
- CSP/security headers via `_headers`; console.log stripped in prod. Good.
- Build-chain dev-dep vulns (vite/postcss/ws) not in shipped bundle. Tracked.

---

## 3. Dead / Vestigial Code (delete or finish)

- **`useCollabStore.ts` (149 LOC)** — collab presence store wired into
  InteractiveCanvas but no transport, no second user can ever appear. Delete or
  build real sync; today it's dead weight in every canvas render.
- **`xstate/sceneMachine.ts` + the `xstate@5` dependency** — exported from core
  index but the app drives scenes through Zustand, not the machine. Removing it
  drops an entire runtime dependency from the bundle.
- **Committed build artifacts in `src/`** — `*.d.ts` / `*.d.ts.map` files sit inside
  `packages/*/src` (e.g. `simulationSchemas.d.ts` 226 lines, `useCollabStore.d.ts.map`,
  `auth/src/index.d.ts`). These are compiler output polluting source, confusing
  graphify, and inviting drift. Delete from src, emit only to dist, gitignore.
- **`dev.py` leaks into the knowledge graph as god node** — `run()`, `cmd_*()`
  dominate graphify's top-10. Exclude tooling from graph corpus or the report is
  measuring the deploy script, not the product.
- **Admin analytics (`SupabaseAnalyticsPanel`, XPHistoryChart, ScenarioCompletionChart)**
  — depends on Supabase env vars that are never set in the static deployment; renders
  a "set env vars" placeholder. Either ship Supabase for real (with RLS, see S4) or
  cut the whole `admin/` tree and the `recharts` usage that comes with it in app code.
- **Duplicate scenario generations** — `cloud-beginner/intermediate/advanced` AND
  `redesigned/cloud.ts` AND `cloud/challenges.ts` + `cloud/quizzes.ts` coexist.
  Decide which generation is canonical per blueprint; archive the rest. Same risk
  brewing for cicd (`cicd.ts` vs `redesigned/cicd.ts`).

---

## 4. Architecture Assessment

**Good:** monorepo split (core/scenarios/auth) is right-sized; single
`validateScenario` pipeline branching on modality; clean payload vs render-time edge
separation; adapter pattern for auth/sync with local fallback; zod at the share-link
boundary; all files under the 800-line cap.

**Lean score: B-.** The engine (~6k LOC) is lean. The fat is:
- Scenario data files (~10k LOC) — fine as data, but the per-file boilerplate
  (catalog entry + objectiveResolver + SCENARIO_IDS + category re-export, four
  places per scenario) is a manual N-way sync that WILL drift. A single
  `defineScenario()` registration that derives all four would remove an entire
  class of future bugs.
- Three view wrappers (`SliderView`/`DnDView`/`QuizView`, ~150 LOC each) are
  near-identical shells around `useValidation` — collapse into one
  `ChallengeView` with a modality switch.

**2026 standards check:** React 19, Vite 6, Tailwind 4, Zustand 5, TS 5.9 — stack is
current. Gaps vs 2026 baseline: react-router still on 6.x (v7 migration tracked),
no error/performance telemetry (even privacy-friendly, client-only), no PWA/offline
manifest despite being a fully-local app (cheap win), no Lighthouse/CI budget gates.

---

## 5. Functionality & Product Gaps

- **Test coverage is the biggest functional risk.** 4 test files for the whole
  engine; zero tests for slider/dnd/quiz validation branches, zero E2E for the core
  loop, zero tests on the auth fallback chain (cloudflare→inMemory adapter swap).
  The 80% coverage standard in CLAUDE.md is aspirational fiction right now.
- **Progression is shallow.** XP and levels exist but there's no spaced-repetition,
  no streaks, no "next recommended scenario," no failure remediation path. The
  blueprint's Merrill-based DEMONSTRATION/INTEGRATION phases exist in content but
  the app doesn't enforce reading them — a user can spam Validate.
- **No analytics on learning itself** (even local): which objectives fail most,
  time-to-validate, retry counts. Dexie already stores sessions/xpEvents; nothing
  reads them back into the UX.
- **Auth flow is a maze:** Supabase adapter + Cloudflare adapter + inMemory adapter +
  localStorage fallback session. Four code paths, one of which (Supabase) appears
  unconfigured anywhere. Collapse to two: Cloudflare (when deployed with D1) and
  local fallback. Delete the Supabase auth adapter unless it has a deployment.

---

## 6. Override Goal — Ordered Workplan

### Phase A — Decide identity (blocks everything)
- [x] A1. DECIDED: (b) hosted product — backend kept (D1 auth already built and
      deployed); local fallback remains mandatory. CLAUDE.md mission updated to
      describe the real deployment model (static + optional Pages Functions).

### Phase B — Security (backend kept)
- [x] B1. Rate-limit `request-code`: 3/10min per email, 10/10min per IP via
      lazily-created `auth_rate_limits` D1 table (`checkRateLimit` in `_shared/auth.ts`).
- [x] B2. Debug code delivery (`AUTH_DEBUG_CODES`/stub) now only honored when the
      request hostname is localhost (`isDebugDeliveryAllowed`); failed real email
      delivery no longer falls back to echoing the code.
- [x] B3. Origin check (`isAllowedOrigin`) on request-code, verify-code, logout.
- [x] B4. "Admin" demoted to cosmetic: documented in CLAUDE.md + AdminGuard comment.
      Server-side RLS remains future work if multi-user analytics ever ships.

### Phase C — Delete dead weight
- [x] C1. `useCollabStore` removed; canvas highlight is now local component state.
- [x] C2. xstate `sceneMachine` + xstate dependency removed from @wireops/core.
- [x] C3. Generated `.d.ts`/`.d.ts.map` purged from all `src/` dirs; gitignored
      (env.d.ts/global.d.ts exempt).
- [~] C4. DEFERRED — scenario generations coexist intentionally (CLAUDE.md notes
      `high-availability-canvas` rename to avoid collision); picking a canonical set
      is a content decision for the author, not a refactor.
- [x] C5. `dev.py` excluded from graphify corpus (`.graphifyignore`).

### Phase D — Consolidate engine
- [x] D1. ALREADY DONE upstream: `registerScenarios(allScenarios)` is a single
      registration that derives scenario IDs, catalog, and resolvers; the manual
      SCENARIO_IDS sync no longer exists. CLAUDE.md rule was stale.
- [x] D2. Slider/DnD/Quiz views merged into `pages/ChallengeView.tsx` (modality prop);
      three ~150-line shells deleted.
- [x] D3. ALREADY DONE upstream: only `cloudflareAuthAdapter` + `inMemoryAuthAdapter`
      exist (the Supabase auth adapter ref was a stale generated `.d.ts`). Supabase
      sync adapter stays behind the SyncAdapter boundary with noop fallback.

### Phase E — Earn "product" status
- [x] E1 (partial). Added `modalityValidation.test.ts`: slider/dnd/quiz validation
      branches + commit semantics (10 tests; suite now 59). Remaining: adapter
      fallback chain test, Playwright E2E of learn-validate-XP loop.
- [ ] E2. DEFERRED — surface Dexie learning analytics; needs UX design that respects
      the player-panel non-negotiable.
- [~] E3. Recommended-next exists via DebriefPanel `connects_to`. Streaks deferred
      (UI placement constrained by player-panel rule).
- [x] E4. PWA manifest + SVG app icon + theme-color added. Offline service worker
      deferred (needs cache-invalidation strategy decision).
- [x] E5. CI workflow `.github/workflows/ci.yml`: install → build → typecheck → test
      on push/PR. Bundle-size budget still to add.

### Bonus fixes landed during this pass
- [x] Fixed pre-existing web typecheck failures that broke `pnpm build` on HEAD:
      `LandingHero.tsx` possibly-undefined ICONS lookup, `vite.config.ts` server
      type error.

---

## 7. What NOT to do

- Do not add more scenario categories until Phase C4 + D1 land — every new scenario
  currently multiplies the 4-way registration drift risk.
- Do not bolt on more half-features (collab, admin dashboards) before the core
  learning loop has tests and retention mechanics.
- Do not violate CLAUDE.md non-negotiables (manual-first validation, XP only in
  `handleValidateScenario`, local fallback always works).
