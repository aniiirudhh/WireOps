# WireOps Dev Log

Running log of features added, bugs fixed, and things broken/reverted. Newest first.

---

## 2026-04-28

### Fixed — ErrorBoundary showing on every scenario/category click

**Symptom**: Clicking any category tab or scenario in ScenarioPicker showed the global "Reload App" error screen.

**Error**: `Error: Scenario not found: configure-auto-scaling` thrown from `validateScenario` inside a React effect.

**Root cause**: `validateScenario` threw unconditionally when `catalog[id]` was undefined. Zustand 5's `persist` middleware hydrates synchronously during store creation (before `registerScenarios` runs), leaving `catalog: {}` transiently. React 18 concurrent mode escalates errors thrown from effects to the nearest ErrorBoundary — so any window where the catalog was empty crashed the whole UI.

**Files changed**:
- `packages/core/src/stores/useScenarioStore.ts` — `validateScenario` now returns `{ isValid: false, ... }` with a `console.warn` instead of throwing; added `onRehydrateStorage` to repopulate catalog after persist hydration
- `apps/web/src/pages/SliderView.tsx` — passive validation effect now guards on `scenarioCatalog[id]` before calling; `scenarioCatalog` added to deps
- `apps/web/src/pages/DnDView.tsx` — same guard
- `apps/web/src/pages/QuizView.tsx` — same guard
- `packages/core/dist/` — rebuilt

---

## 2026-04-23 (approx)

### Refactor — Dead code cleanup (`/refactor-clean`)

Removed unused exports, files, and dead utilities identified by `knip`/`ts-prune`. No functional changes.

---

## Earlier sessions

### Feature — Slider, DnD, Quiz challenge modalities

Added three non-canvas learning modalities:

| Modality | Route | Component | Example scenario |
|----------|-------|-----------|-----------------|
| `slider` | `/challenge/slider/:id` | `SliderView.tsx` | configure-auto-scaling |
| `dnd` | `/challenge/dnd/:id` | `DnDView.tsx` | classify-aws-services |
| `quiz` | `/challenge/quiz/:id` | `QuizView.tsx` | (quiz scenarios) |

`ScenarioCard.modality` field gates which view renders. `useScenarioNavigation` routes correctly per modality. All share the same `validateScenario` pipeline (branches on modality context fields: `sliderValues`, `dndPlacements`, `quizAnswers`).

### Feature — Redesigned scenario system

`packages/scenarios/src/categories/redesigned.ts` — new canonical scenarios that supersede legacy canvas ones. `withHiddenLegacy()` in `index.ts` auto-hides old canvas scenarios whose IDs appear in `REDESIGNED_IDS`.

### Feature — BriefingPanel + DebriefPanel

Replaced `CompletionCardModal` with `DebriefPanel` (full-canvas takeover after validation). Added `BriefingPanel` (collapsible side panel, shows scenario context before interaction). Both wired into `CanvasView`.

### Feature — Merrill 5-principle content structure

Added optional `briefing`, `activation`, `demonstration`, `integration` fields to `ScenarioCard`. All 12 Cloud scenarios retrofitted. Other domains pending (see `ROADMAP.md`).

### Feature — Rebranding devsim → WireOps

Package scopes, Cloudflare Pages project, wrangler config, storybook theme all updated to `wireops`/`@wireops/*`. 100% complete.

### Feature — Turborepo monorepo setup

`apps/web` (main), `apps/storybook` (dev), `packages/core`, `packages/scenarios`, `packages/auth`. Zustand 5 + Dexie for local state. No backend required — pure static Cloudflare Pages site.
