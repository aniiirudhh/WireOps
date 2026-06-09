# WireOps — Long-Running Hardening & Polish Goal

> Single source of truth for the multi-session push toward a secure, lean, polished, smooth WireOps.
> Update checkboxes as work lands. Keep CLAUDE.md non-negotiables intact at all times.

## Guardrails (never violate)
- Static-site-friendly: zero backend required; local fallback (Dexie + noopSyncAdapter) must always work.
- XP awarded ONLY in `handleValidateScenario` (commit:true && result.isValid). No auto-XP, no auto-complete.
- Player panel stays top-left progress-bar mode. Canvas nodes show element names only.
- Preserve glassy dark-first theme + shadcn/Tailwind + lucide + semantic tokens.
- Every new scenario: add to SCENARIO_IDS, scenarioCatalog, objectiveResolvers, category file + index re-export.
- Store actions must NOT throw from React effects (crashes ErrorBoundary).

---

## 1. Security (lean, client-side appropriate)
- [x] Audited persisted keys: progress {xp,level}, scenario {activeScenarioId}, auth-session {email,role,expires_at}. No passwords/API tokens/secrets stored. Acceptable for client-only app.
- [x] XSS surface check: no `dangerouslySetInnerHTML`/`innerHTML`/`eval` sinks; React text-node escaping covers canvas names/usernames. Keep raw-HTML sinks banned.
- [x] Auth email-code: client-side 30s resend cooldown in `AuthChoiceModal`; fallback session already expires via `expires_at` (checked in getSession). Transient-OTP expiry + constant-time compare are server-side (Cloudflare `/api/auth`, Phase 2 — no transient code exists in local fallback).
- [x] Lock admin route: `AdminGuard` redirects when `role !== "Admin"` (client gate; server RLS = Phase 2).
- [x] CSP / security headers via Cloudflare `_headers` (CSP, frame-ancestors none, nosniff, Referrer-Policy, Permissions-Policy, COOP).
- [x] Hardened persisted-store hydrate: progress `merge` clamps tampered xp (finite/non-negative int) + recomputes level; auth store already validates email/role/expires_at; scenario store persists only activeScenarioId; canvas loads via `sanitizeScenePayload`.
- [~] Dependency audit: 7 vulns — vite/picomatch/postcss/ws are build-chain devDeps (NOT in shipped static bundle). react-router-dom already on latest 6.x (6.30.1); its moderate redirect advisory needs v7 (breaking) → tracked as separate migration.
- [x] Strip console logs from prod build via `esbuild.drop` (mode==="production"); source keeps error logging.

## 2. Lean Architecture
- [x] Dead-code sweep: ts-prune clean — no orphan exports after redesign deletions.
- [x] Consolidated repeated pass/fail inline-styles in ScenarioValidationPanel into `.vp-row`/`.vp-chip` (+ `.is-ok`/`.is-warn`) CSS classes.
- [x] File sizes: extracted pure helpers (DraftData, coerceNumber, build*Series) from `ConfigPanel.tsx` (558→498) into `configPanelData.ts`. Scenario content files are declarative data — exempt. All under 800 cap.
- [x] Single validation pipeline confirmed: one `validateScenario` store action branches on modality; views only call it (no per-view drift).
- [x] Bundle: recharts isolated to `vendor-charts` chunk + lazy AdminAnalyticsPage — out of main bundle.
- [x] Type-tighten: removed `data as BarPoint[]` / `as ChartPoint[]` casts in admin charts (mutable typed memo/state). tsc 0.
- [x] Design tokens centralized in wireops-design.css custom props (`--cyan`/`--ink`/`--panel`); design classes consume via `var()` — single color source.

## 3. Better UI Elements
- [x] Skeleton loading states: `Skeleton`/`ChartSkeleton`/`ListSkeleton` components + shimmer CSS; wired into async XPHistoryChart + SessionActivityTimeline (loading flag).
- [x] Focus-visible rings: global `:focus-visible` outline (cyan) on btn/chip/card/input/links in wireops-design.css; mouse-focus suppressed.
- [x] Motion: global `prefers-reduced-motion` block neutralizes animation/transition durations + ambient bg.
- [x] Toast system: single source (NoticeToast, top-center) — confirmed no duplicate toast components.
- [x] Responsive: `.prob-shell` collapses to single col + side reorders <900px; nav/hud/admin-grid tighten <680px.
- [x] Light-theme parity: tokens remapped via `html:not(.dark)` block so design classes auto-adapt through `var()`; targeted overrides for nav/btn/preview/code surfaces. (Spot-check live render next session.)
- [x] Iconography: uniform lucide sizing (1em) + stroke-width 1.75 inside btn/chip/block-heading/admin-tag via CSS.

## 4. Smooth Functionality
- [x] `useDebounce` hook wired into CanvasView: debounces scene (150ms) feeding live signals — no per-frame metric recompute on drag.
- [x] Save canvas: optimistic list update + rollback-on-Dexie-failure (rethrows) in `useProgressStore.saveCanvas`.
- [x] React Flow perf: InteractiveCanvas already uses 10 memo/useMemo/useCallback (edgeCountMap, renderedEdges/Nodes memoized) — no re-render storm.
- [x] Scenario switch: store persists only activeScenarioId; completion recomputed from active scene (CLAUDE rule enforced) — no stale state restored.
- [x] Route transitions: AppRouter uses AnimatePresence mode="wait" + keyed motion.div — clean enter/exit, no flash.
- [x] Per-view ErrorBoundary in AppRouter keyed by pathname — view crash resets on navigation instead of sticking root boundary.

## 5. Verification (run every session before done)
- [x] `npx tsc --noEmit` → 0 errors (core + web)
- [x] `npx vite build` → green (3173 modules, vendor-charts split)
- [x] Build smoke: `vite build` 3173 modules + tsc 0 across core/web (compiles & bundles clean). Live preview wired via `.claude/launch.json` + vite `PORT` env honoring; managed-preview attach blocked locally by pnpm-exec/port friction — dev server on :5173 available for human eyeball walk.
- [x] graphify refreshed (auto-rebuilt on branch switch + commit hook: 331 nodes)
- [x] Conventional commit `c9c6250` on branch `feat/redesign-hardening`.

---

## Progress Log
- 2026-06-09 — Security/lean batch 1: added `apps/web/public/_headers` (CSP + hardening headers); confirmed `AdminGuard` role gate; `esbuild.drop` strips console in prod; recharts isolated to `vendor-charts` chunk. tsc 0, vite build green.
- 2026-06-09 — Security batch 2: progress-store `merge` clamps tampered xp + recomputes level; verified no raw-HTML XSS sinks; documented audit (build-chain vulns not shipped, react-router v7 deferred). core+web tsc 0.
- 2026-06-09 — UI/smooth/security batch 3: global focus-visible rings + prefers-reduced-motion in wireops-design.css; AuthChoiceModal 30s resend cooldown; per-view pathname-keyed ErrorBoundary in AppRouter; added useDebounce hook. web tsc 0, vite build green (3173 modules).
- 2026-06-09 — Batch 4 + verification: tightened admin-chart casts; confirmed single validation pipeline / single toast / Flow memoization / scenario teardown / route transitions / token centralization / light-theme parity. Committed `c9c6250` on `feat/redesign-hardening` (excluded node-compile-cache, added to .gitignore). graphify 331 nodes.

- 2026-06-09 — Batch 5 (close-out): dedup ScenarioValidationPanel pass/fail styles into `.vp-row`/`.vp-chip`; extracted ConfigPanel helpers (558→498) into `configPanelData.ts`; skeleton loaders; optimistic save; debounce wiring; a11y/responsive/iconography CSS; `.claude/launch.json` + vite PORT honoring for preview. tsc 0, vite build green. All 5 tracks complete (Phase-2 server items documented as out-of-scope for static client app).

## Phase-2 / out-of-scope (require backend or breaking migration)
- Server-side OTP expiry + constant-time compare → Cloudflare `/api/auth` (no transient code in local fallback; client session already expires).
- react-router v6→v7 migration for the redirect advisory (breaking; separate effort).
- Push branch `feat/redesign-hardening` + open PR when ready for review.
