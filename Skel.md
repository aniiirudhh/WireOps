# WireOps Project Skeleton

This file combines project context and developer guidelines. Treat it as the product and architecture baseline unless the user explicitly overrides it.

---

## Product Intent

`WireOps` is a user-facing, fully client-side, gamified learning app for cloud, DevOps, Docker/Kubernetes, and AI/ML lifecycle simulations.

The main public app is `apps/web`.
Storybook is a developer tool only.

The product goal is:

- teach by interaction, not passive reading
- let users load scenarios quickly and manipulate infrastructure/ML systems visually
- reward progress with XP, levels, completion loops, and scenario guidance
- stay deployable as a static site with no backend required today

## Current Non-Negotiables

These should remain intact unless the user explicitly asks to change them:

- Keep the current visual direction and theme vibes.
- Keep the landing page / app personality intact.
- Keep the shadcn-based UI direction intact.
- Keep the React Flow canvas and custom infrastructure/ML nodes intact.
- Keep the XP, save/load, share URL, validation, and monitor feedback loops intact.
- Keep the app deployable as a static Cloudflare Pages site.

Current UI policy:

- Do not show scenario completion toast notifications near the header theme toggle (for example, no "Basic Deployment complete" toast).
- Do not show scenario-title success toasts near the header theme toggle when loading or switching scenarios; that state should live in the scenario hub and loaded-scenarios panel instead.
- Keep the top-left player panel in progress-bar mode (not chart mode): XP line + animated horizontal bar + level badges + loaded-scenarios quick-switch list.
- Canvas node cards must display only element names (no visible "Node" prefix tag in headers).
- Scenario validation is manual-first: live checks can update feedback, but scenarios must not auto-complete or auto-award XP on passive slider changes.
- Expose a Validate button plus live criteria dashboard (latency, cost, connection coverage, etc.) so players manually commit once derived metrics pass.

## Theme And Vibe Guardrails

Do not flatten the current UI into generic SaaS styling.

The current design language is:

- dark-first but now supports light mode via a persisted toggle
- glassy, atmospheric, slightly cinematic
- gradient-backed and layered instead of flat
- product-like, not dashboard-template-like
- technical but still approachable
- motion used for emphasis, not decoration spam

Visual constraints:

- preserve the current hero energy and scenario-card polish
- preserve lucide iconography and the current shadcn/Tailwind token system
- preserve semantic theme tokens in `apps/web/src/index.css`
- avoid replacing the current design with plain white cards and default typography
- avoid introducing purple-heavy branding unless explicitly requested

## Current Architecture

### Apps

- `apps/web`: main public product
- `apps/storybook`: component/dev tool

### Packages

- `packages/core`: canvas, nodes, stores, schemas, shared simulation primitives, sync adapter interface
- `packages/scenarios`: scenario definitions, categories, scenario exports
- `packages/auth`: auth boundary with Supabase-backed sessions, local fallback, Supabase sync adapter

### Deployment

- Cloudflare Pages deploy target is `apps/web/dist`
- primary deploy command is `pnpm deploy:demo`

## Current Core Functionality

### Learning Flow

- rich marketing landing page (`LandingHero`) with animated infinite marquee strip (`MarketingStrip`) and "Get Started" CTA
- `AuthChoiceModal` — single-step username + role form (replaces old `LoginModal`); detects new vs returning user via Dexie session lookup
- new users automatically land on the `canvas-demo` scenario with a `DemoTooltipOverlay` floating pill guiding first interaction
- `ScenarioPicker` — full-screen post-login scenario grid with category filters and staggered card animations
- live interactive canvas
- node config panels with sliders and metrics
- scenario validation and success-state feedback (manual Validate only — no auto-XP on scenario load)
- XP and level progression (XP only from manual Validate; no XP on scenario load)
- XP bar in the header (`HeaderXPBar`) with spring animation and glow on XP gain

### Persistence And State

- auth uses Zustand persist
- XP and saved canvases use Dexie (local source of truth)
- **sessions tracked in Dexie** via `useSessionStore` (`packages/core`): `sessions` table stores `{ username, sessionId, isNew, createdAt, lastActive }`; `sessionId` displayed in the player panel as `Session #abc12345`
- new vs returning user detected by querying the `sessions` table on login; `isNewUser` flag drives the demo scenario auto-load
- optional Supabase sync for XP events and saved canvases (best-effort, fire-and-forget)
- live multi-tab highlight uses BroadcastChannel
- shareable scenes use URL encoding
- without Supabase env vars, `noopSyncAdapter` is used — zero behavior change from the static-site baseline

### Supported Simulation Areas

- cloud infrastructure scenarios
- AI/ML pipeline and MLOps scenarios
- monitoring and drift/retrain loops

### Current Categories

- `cloud` (3 scenarios)
- `mlops` (4 scenarios)
- `docker-k8s` (2 scenarios)
- `networking` (3 scenarios)
- `cicd` (3 scenarios)
- `security` (3 scenarios)
- `platform-engineering` (3 scenarios)

**Total: 21 scenarios** across 7 categories.

A special `canvas-demo` scenario exists in `packages/scenarios/src/categories/demo.ts`. It is included in `SCENARIOS` for app lookup but is **not** in `scenarioCategories`, so it is invisible in the ScenarioPicker UI. It auto-loads only for new users.

## Scenario System Rules

The scenario system should remain plug-and-play.

The intended model is:

- add a new category file in `packages/scenarios/src/categories`
- export it through `packages/scenarios/src/categories/index.ts`
- let the web app consume categories dynamically
- avoid hardcoding dozens of new scenarios directly inside the app

This is the direction for scaling to 100+ scenarios.

Validation engine baseline:

- `useScenarioStore.validateScenario` supports richer signals (`totalCost`, `uptime`, `connectionCoverage`) and optional `commit` mode.
- Live validation uses `commit: false` to prevent auto-solving.
- Success criteria can include node presence, accuracy/F1, drift, uptime, cost budget, connection coverage, and deployment status.
- Persisted scenario-store data must not restore old completion states; completion should be recomputed from the active scene, not revived from stale local storage.
- Objective completion logic uses a data-driven `objectiveResolvers` map (keyed by `ScenarioId`) instead of a switch statement, making it extensible without editing control flow.
- Scenario ID validation uses `isScenarioId()` (a set-based type guard exported from `packages/core`) instead of duplicated ID lists.
- **XP is never awarded on scenario load.** `handleScenarioLoad` no longer calls `addXP(xpReward)`. XP is awarded only inside `handleValidateScenario` when `commit: true` and `result.isValid` and the scenario has not already been awarded this session.

## Auth And Sync Direction

The app does not use real DB auth yet, by design. Data sync to Supabase is now wired code-side but requires Supabase project setup to activate.

Current rule:

- UI and flow work with local fake auth now
- integration boundary lives in `packages/auth`
- future Supabase or Firebase should plug in behind the auth adapter, not force app-wide rewrites
- `packages/auth` now has two valid modes:
  - Supabase-backed session persistence when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are configured
  - local fallback session persistence in `localStorage` when Supabase is intentionally not configured
- `packages/auth` also exports `createSupabaseSyncAdapter` and `getSupabaseClient` for data sync
- `packages/core` defines a `SyncAdapter` interface with `noopSyncAdapter` as the default; `configureSyncAdapter()` activates Supabase sync at runtime
- Supabase schema lives in `supabase/migrations/` (tables: `users`, `sessions`, `xp_events`, `saved_canvases`; RLS is permissive pending proper Supabase Auth adoption)
- Dexie remains the local source of truth; Supabase sync is best-effort with fire-and-forget writes and last-write-wins merge on hydrate
- All sync errors are caught and logged silently — never surfaced as UI errors

When adding real auth later:

- preserve the current role-based onboarding flow
- preserve the login modal UX
- keep the static-site-friendly path as long as possible
- keep the local fallback session path intact for demo/dev environments

## Recently Completed

- ✅ added 4 new scenario categories: Networking, CI/CD, Security, Platform Engineering (12 new scenarios total)
- ✅ adjusted XP rewards on 4 existing scenarios to align with Easy/Medium/Hard tiers
- ✅ integrated new categories into ScenarioPicker and ScenarioHub with dedicated icons and color schemes

## Planned Near-Future Expansion

These are already aligned with the project direction:
- **Admin Analytics Page (Admin role only):** Progress trackers across all users, global leaderboard, session analytics, XP distribution charts — visible only when `role === "Admin"`. Data sourced from Supabase `sessions`, `xp_events`, and `users` tables. Protected by a route guard checking `useAuthStore.getState().role === "Admin"`.
- script-driven helpers (`scripts/seed-scenarios.mjs`, `scripts/validate-scenarios.mjs`, `scripts/deploy-web.sh`)
- Supabase project setup to activate the already-wired sync adapter (apply `supabase/migrations/*.sql`, configure env vars)
- tighten RLS policies in `supabase/migrations/002_rls_policies.sql` when proper Supabase Auth (JWT-based) is adopted
- shared UI package in `packages/ui` when component reuse justifies it
- optional backend or Next.js/Electron shells later without breaking the current package model

## Current Helpers

- `pnpm seed:scenarios` (stub enumerates category files for future DB seeding)
- `pnpm validate:scenarios` (detects duplicate scenario IDs)
- `pnpm deploy:web` (thin wrapper around the Cloudflare Pages deployment script)

## Do Not Break Checklist

Before major changes, keep these working:

- `apps/web` is the main deployable app
- `pnpm --filter web typecheck`
- `pnpm --filter web build`
- `pnpm deploy:demo`
- scenario cards still load scenes correctly
- React Flow canvas still renders and edits nodes correctly
- theme toggle still works and persists
- landing page still feels intentional and polished

## Useful Commands

```bash
pnpm dev
pnpm --filter web typecheck
pnpm --filter web build
pnpm build
pnpm deploy:demo
```

## App.tsx Component Architecture

`apps/web/src/App.tsx` is the orchestrator. UI sections are extracted into focused components:

**Landing / Auth:**
- `LandingHero` — rich two-column marketing hero with feature cards and "Get Started" CTA; includes `MarketingStrip` at the bottom
- `MarketingStrip` — infinite right-to-left Framer Motion marquee of feature labels; glassy background
- `AuthChoiceModal` — single-step username + role login form (replaces old `LoginModal`); calls `createSession`/`loadSession` on success
- `DemoTooltipOverlay` — fixed bottom-center floating pill; shown to new users when the demo scenario loads; dismissed with "Got it →"

**Post-login flow:**
- `ScenarioPicker` — full-screen scenario grid with category tabs and animated cards; shown after login before canvas

**Canvas view:**
- `AppHeader` — logo, theme toggle, auth actions, badges; second row shows `HeaderXPBar` when in canvas view
- `HeaderXPBar` — animated XP progress bar with spring width + glow pulse on XP gain
- `ScenarioHub` — collapsible accordion: inactive scenarios = compact rows, active scenario = expanded with objectives + hints toggle
- `XPBadgePanel` — username, role, `Session #<id>` display, earned/unearned level badges, loaded-scenarios quick-switch
- `ScenarioValidationPanel` — objectives (Framer Motion slide-in), success cards, live criteria, validate button, hints
- `SaveCanvasPanel` — save/load/delete canvas snapshots
- `StatusPanel` — sync status and monitor feedback trigger
- `MonitorFeedbackModal` — drift feedback dialog
- `NoticeToast` — transient notification overlay
- `AppFooter` — site footer

**Helper logic (`apps/web/src/lib/`):**
- `theme.ts` — theme mode type, storage key, initial theme resolver
- `sceneSignals.ts` — derives accuracy, F1, drift, cost, uptime, latency, throughput, deployment status from a scene
- `defaults.ts` — default scenario constant and initial scene resolver (including URL-encoded scene params)

**View state machine (`App.tsx`):**
- `"landing"` → `LandingHero` (unauthenticated)
- `"scenarioPicker"` → `ScenarioPicker` (post-login)
- `"canvas"` → full 2-column dashboard
- `AnimatePresence mode="wait"` handles all transitions
- URL `?scene=` param → skips to `"canvas"` on load
- Persisted session → `initializeSession()` corrects view to `"canvas"` on refresh

---

# Repository Guidelines

## Project Structure & Module Organization

`WireOps` is a pnpm workspace/Turborepo monorepo. Main app code lives in `apps/web`; `apps/storybook` is the component sandbox and should not be treated as the primary product. Shared logic lives in `packages/core` (canvas, stores, hooks, schemas, sync adapter interface), `packages/scenarios` (scenario catalogs and categories), and `packages/auth` (Supabase-ready auth boundary with local fallback sessions and Supabase sync adapter). Supabase migration files live in `supabase/migrations/`. Utility scripts live in `scripts/`. Treat `PROJECT_CONTEXT.md` as product memory before making structural or UX changes.

`apps/web/src/App.tsx` is the orchestrator. UI is decomposed into focused components in `apps/web/src/components/`:

**Landing / Auth:** `LandingHero`, `MarketingStrip`, `AuthChoiceModal`, `DemoTooltipOverlay`
**Post-login flow:** `ScenarioPicker`
**Canvas view:** `AppHeader`, `HeaderXPBar`, `ScenarioHub`, `XPBadgePanel`, `ScenarioValidationPanel`, `SaveCanvasPanel`, `StatusPanel`, `MonitorFeedbackModal`, `NoticeToast`, `AppFooter`

Helper logic lives in `apps/web/src/lib/` (`theme.ts`, `sceneSignals.ts`, `defaults.ts`).

The app uses a 3-view state machine: `"landing" | "scenarioPicker" | "canvas"` controlled by local React state. `AnimatePresence mode="wait"` handles transitions. Session state is managed by `useSessionStore` in `packages/core`.

**Key stores (all in `packages/core/src/stores/`):**
- `useAuthStore` — login, logout, role, `initializeSession`
- `useProgressStore` — XP ledger (Dexie + optional Supabase sync), saved canvases, `addXP`, `awardScenarioXP`
- `useScenarioStore` — scenario catalog, objective resolution, validation engine (`commit: false` = preview, `commit: true` = XP award)
- `useSessionStore` — `sessionId` (UUID), `isNewUser`, `createSession`/`loadSession`/`clearSession`; backed by Dexie `sessions` table

**Dexie tables (v2 schema in `packages/core/src/lib/db.ts`):** `xpEvents`, `savedCanvases`, `sessions`

## Build, Test, and Development Commands

- `pnpm install`: install workspace dependencies. `only-allow` enforces pnpm.
- `pnpm dev`: run the full workspace with Turbo.
- `pnpm build`: build all packages and apps.
- `pnpm typecheck`: run strict TypeScript checks across the workspace.
- `pnpm validate:scenarios`: catch duplicate or invalid scenario definitions.
- `pnpm --filter web build`: build only the deployable web app.
- `pnpm deploy:demo`: build and deploy `apps/web` to Cloudflare Pages.

## Coding Style & Naming Conventions

Use TypeScript with strict typing and 2-space indentation. Prefer React function components and colocate UI by feature. Use `PascalCase` for components (`InteractiveCanvas.tsx`), `camelCase` for functions and stores (`useScenarioStore.ts`), and kebab-case only for folder or script names where already established. Edit source files only; do not hand-edit generated output in `dist/`, `storybook-static/`, or cache directories.

## Testing Guidelines

There is no dedicated Jest/Vitest suite yet. Current acceptance checks are:

- `pnpm typecheck`
- `pnpm build`
- `pnpm validate:scenarios`
- manual verification in `apps/web` or `apps/storybook`

When adding tests later, place them beside the feature or under `src/__tests__` using `*.test.ts` / `*.test.tsx`.

## Commit & Pull Request Guidelines

Git history is not available in this workspace snapshot, so use clear imperative commit messages such as `fix scenario persistence` or `add supabase session fallback`. Keep commits scoped to one concern. PRs should include a short summary, affected packages/apps, validation steps run, and screenshots or screen recordings for UI changes.

## Scenario Rules For Agents

- New scenarios go in `packages/scenarios/src/categories/<category>.ts` and are re-exported through `packages/scenarios/src/categories/index.ts`.
- Every new scenario ID must be added to `SCENARIO_IDS` in `packages/core/src/types/simulation.ts`.
- Every new scenario must have a matching entry in `scenarioCatalog` and `objectiveResolvers` in `packages/core/src/stores/useScenarioStore.ts`.
- The special `canvas-demo` scenario is in `packages/scenarios/src/categories/demo.ts`. It is included in `allScenarios` but NOT in `scenarioCategories`, so it is hidden from the ScenarioPicker. Do not remove it.
- XP is **never** awarded on scenario load. `handleScenarioLoad` must not call `addXP`. XP flows only through `handleValidateScenario`.

## Security & Configuration Tips

Keep secrets out of source control. Supabase uses `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`; Cloudflare deploys use Wrangler auth. Prefer static-site-safe changes and preserve the current design guardrails captured in `PROJECT_CONTEXT.md`.

---

## Immediate Follow-up Steps

1. Keep extending `packages/scenarios` with new categories before touching `apps/web` code.
2. Use `scripts/validate-scenarios.mjs` whenever adding or modifying scenario files to catch duplicate IDs early.
3. When introducing shared UI pieces, prefer `packages/ui` so `apps/web` stays lean.
4. When adding new scenarios, add a corresponding entry to the `objectiveResolvers` map in `packages/core/src/stores/useScenarioStore.ts`.

## Short-Term Action Items

1. Set up a Supabase project, apply `supabase/migrations/001_initial_schema.sql` and `002_rls_policies.sql`, and configure `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` to activate sync.
2. Tighten RLS policies once proper Supabase Auth (JWT-based) replaces the current anon-key-gated approach.
3. Maintain the visual/UX guardrails (dark glassmorphism, hero energy, node-focused metrics) while layering in any remaining auth/session scaffolding.
4. Keep the Cloudflare Pages URL (`https://wireops-demo.pages.dev`) accessible from any device, including phones—just open that public URL and the latest build will load.

## Access Reminder

The deployed site is accessible from any device via `https://wireops-demo.pages.dev`, so you can open it from your phone just like any public URL.

## Working Principle For Future Edits

When extending the product:

- prefer extraction into packages over app-local sprawl
- preserve current UX quality while scaling structure
- add new functionality without regressing the current core loop
- treat this app like a real product, not a prototype throwaway
