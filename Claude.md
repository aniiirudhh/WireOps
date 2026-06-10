# CLAUDE.md — WireOps

Single source of truth for rules and guardrails.

## graphify

This project has a graphify knowledge graph at graphify-out/.

Rules:
- Before answering architecture or codebase questions, read graphify-out/GRAPH_REPORT.md for god nodes and community structure
- If graphify-out/wiki/index.md exists, navigate it instead of reading raw files
- For cross-module "how does X relate to Y" questions, prefer `graphify query "<question>"`, `graphify path "<A>" "<B>"`, or `graphify explain "<concept>"` over grep — these traverse the graph's EXTRACTED + INFERRED edges instead of scanning files
- After modifying code files in this session, run `graphify update .` to keep the graph current (AST-only, no API cost)

## Mission & Product Intent
Fully client-side, gamified learning app for cloud, DevOps, Docker/K8s, and AI/ML lifecycle simulations.
Main app = `apps/web`. Storybook is dev-only.
Deployment model: Cloudflare Pages static site + optional Pages Functions backend (`apps/web/functions/` — D1-backed email-code auth). The app MUST remain fully functional without the backend: when `/api/auth/*` is unavailable, the in-memory/localStorage fallback adapter takes over. "Admin" role is a client-side UI gate only (cosmetic) — no server-side authorization exists.

## Non-Negotiables (NEVER violate)
- Keep glassy, atmospheric, cinematic dark-first theme (light toggle allowed).
- Preserve shadcn/Tailwind + lucide icons + semantic tokens in `apps/web/src/index.css`.
- Canvas nodes show ONLY element names — no "Node" prefix.
- Scenario validation is manual-first: live metrics update, but XP + completion require explicit "Validate" button.
- No auto-XP, no auto-complete on passive changes or scenario load.
- No scenario completion toasts near header theme toggle.
- Top-left player panel stays in progress-bar mode (XP line + animated bar + level badges + loaded-scenarios list).
- Static-site-friendly: no real DB auth required today; local fallback must always work.

## Critical Rules (Claude MUST follow every time)
- XP awarded ONLY inside `handleValidateScenario` when `commit: true` AND `result.isValid`. NEVER in `handleScenarioLoad` or on scenario switch.
- New scenarios go exclusively in `packages/scenarios/src/categories/<category>.ts`, re-exported via `index.ts`.
- Every new scenario ID MUST be added to `SCENARIO_IDS` in `packages/core/src/types/simulation.ts`.
- Every new scenario MUST have entries in `scenarioCatalog` AND `objectiveResolvers` in `useScenarioStore.ts`.
- New modality scenarios MUST set `modality` field on `ScenarioCard` and extend validation/objectives accordingly.
- Challenge payloads (`SliderChallengePayload`, `DnDChallengePayload`) never reach persisted state; use type guards when accessing `scene`.
- `canvas-demo` scenario (in `demo.ts`) is hidden from ScenarioPicker but auto-loads for new users — never remove it.
- Persisted scenario-store data must NOT restore old completion states; recompute from active scene.
- Auth/sync: use `packages/auth` boundary + `SyncAdapter` interface. Cloudflare D1 is the only backend; `noopSyncAdapter` is the default until the D1 sync adapter lands in Phase 2.2. Dexie is local source of truth.
- `import "@wireops/scenarios"` in `apps/web/src/main.tsx` is CRITICAL — it triggers `registerScenarios()` at startup. Never remove it or make it lazy/conditional or all scenarios silently disappear. Bundler-protected via `sideEffects: true` in package.json; runtime-guarded via error in `getScenarioDefinition()` if catalog is empty.

## Architecture
- Turborepo monorepo: `apps/web` (main), `apps/storybook` (dev only)
- Packages: `packages/core` (canvas, stores, hooks, schemas), `packages/scenarios`, `packages/auth`
- State: Zustand stores + Dexie (`xpEvents`, `savedCanvases`, `sessions`)
- Views in `App.tsx`: `"landing" | "scenarioPicker" | "canvas"` with `AnimatePresence mode="wait"`

## Learning Modalities

| Modality | Discriminator | Component | Scenarios |
|----------|--------------|-----------|-----------|
| `canvas` | `"nodes" in scene` | `InteractiveCanvas` | all infra/ML scenarios |
| `slider` | `"sliders" in scene` | `SliderChallenge.tsx` | configure-auto-scaling, configure-cdn-parameters |
| `dnd` | `"dndItems" in scene` | `DnDChallenge.tsx` | classify-aws-services, classify-k8s-components |

- `ScenarioCard.modality` determines which component renders
- All modalities share the same validation pipeline (`validateScenario()` branches on modality)
- Challenge state lives in App.tsx, not persisted

## Scenario Content Pipeline

**MANDATORY: Before building any new category, domain, topic, or scenario — read `wireops-content-blueprint.md` in the project root first.** That file is the single source of truth for how content is structured and written.

## Canvas Rendering Notes
- Edge roles inferred at render time via `renderedEdges` memo (sourceType/targetType injected) — never stored in `ScenePayload`
- `deferredEdges` = clean storable payload; `renderedEdges` = render-only with extra type metadata
- Node stat chips remap cpu/ram/cost to semantic labels per node type via `resolveStatChips()` in `InfraNodeCard.tsx`
- Connectivity health dot uses `edgeCountMap` memo injected into `renderedNodes.data.connectedEdgeCount`

## Rebranding Status (devsim → WireOps)

**Fully Completed:** ✅
- ✅ Root folder: `/WireOps` (renamed from `/devsim-react`)
- ✅ Root package name: `wireops` (package.json)
- ✅ Wrangler config: Project name `wireops` (wrangler.toml)
- ✅ Package scopes: `@wireops/auth`, `@wireops/core`, `@wireops/scenarios`
- ✅ Cloudflare Pages project: `wireops` (https://wireops.pages.dev)
- ✅ Deploy scripts: All using `wireops` project
- ✅ Storybook theme: `wireops-dark` (apps/storybook/.storybook/preview.ts)
- ✅ CLAUDE.md title: "WireOps"

**Separate Deployment:**
- 📁 Storybook: `wireops-storybook` project (separate Cloudflare Pages site)

**Status: 100% Complete** — All references updated, branding fully transitioned to WireOps

## Build & Deployment

**Cloudflare Pages Project**: `wireops` (https://wireops.pages.dev)

**Fresh Deployment**:
```bash
pnpm clean          # Remove all dist, node_modules
pnpm install        # pnpm@10.30.3+ required
pnpm build          # Turbo builds all packages in dependency order
python3 dev.py deploy  # Auth check + deploy to Cloudflare Pages
```

**TypeScript Build Fix** (CRITICAL):
- `packages/auth/tsconfig.json` & `packages/scenarios/tsconfig.json` must NOT have `composite: true`
- All `tsconfig.build.json` files must include `declaration: true` to emit `.d.ts` files
- Core depends on auth declarations being available

**Deployment Notes**:
- Build output: `apps/web/dist/` → Cloudflare Pages
- No backend required — all state is local (Zustand + Dexie)
- `_redirects` file handles SPA routing

## ScenarioPicker Filtering

- `ScenarioPicker` uses the `categories` prop (not `s.category` field) to filter and count scenarios per category.
- This means a scenario's `category` field does NOT need to match the display category id — membership is determined by which `categories[].scenarios` array it appears in.
- The canvas-only "High Availability" scenario in `cloud-intermediate.ts` uses id `"high-availability-canvas"` to avoid collision with the redesigned `"high-availability"` scenario in `redesigned.ts`.

## Key File Locations
```
apps/web/src/
  App.tsx                          # view routing, modality state, validate handler
  components/
    SliderChallenge.tsx            # slider modality UI
    DnDChallenge.tsx               # drag-and-drop modality UI
    ScenarioPicker.tsx             # scenario browser with modality badges

packages/core/src/
  types/simulation.ts              # SCENARIO_IDS, modality types
  stores/useScenarioStore.ts       # scenarioCatalog, objectiveResolvers, validation
  components/
    InteractiveCanvas.tsx          # React Flow canvas, edgeCountMap, renderedEdges
    edges/ScenarioEdge.tsx         # role-based animated edges
    nodes/InfraNodeCard.tsx        # stat chips, health dot

packages/scenarios/src/
  categories/                      # one file per category; re-export via index.ts
    challenges.ts                  # slider + dnd challenge scenarios
```

# context-mode — MANDATORY routing rules

You have context-mode MCP tools available. These rules are NOT optional — they protect your context window from flooding. A single unrouted command can dump 56 KB into context and waste the entire session.

## BLOCKED commands — do NOT attempt these

### curl / wget — BLOCKED
Any Bash command containing `curl` or `wget` is intercepted and replaced with an error message. Do NOT retry.
Instead use:
- `ctx_fetch_and_index(url, source)` to fetch and index web pages
- `ctx_execute(language: "javascript", code: "const r = await fetch(...)")` to run HTTP calls in sandbox

### Inline HTTP — BLOCKED
Any Bash command containing `fetch('http`, `requests.get(`, `requests.post(`, `http.get(`, or `http.request(` is intercepted and replaced with an error message. Do NOT retry with Bash.
Instead use:
- `ctx_execute(language, code)` to run HTTP calls in sandbox — only stdout enters context

### WebFetch — BLOCKED
WebFetch calls are denied entirely. The URL is extracted and you are told to use `ctx_fetch_and_index` instead.
Instead use:
- `ctx_fetch_and_index(url, source)` then `ctx_search(queries)` to query the indexed content

## REDIRECTED tools — use sandbox equivalents

### Bash (>20 lines output)
Bash is ONLY for: `git`, `mkdir`, `rm`, `mv`, `cd`, `ls`, `npm install`, `pip install`, and other short-output commands.
For everything else, use:
- `ctx_batch_execute(commands, queries)` — run multiple commands + search in ONE call
- `ctx_execute(language: "shell", code: "...")` — run in sandbox, only stdout enters context

### Read (for analysis)
If you are reading a file to **Edit** it → Read is correct (Edit needs content in context).
If you are reading to **analyze, explore, or summarize** → use `ctx_execute_file(path, language, code)` instead. Only your printed summary enters context. The raw file content stays in the sandbox.

### Grep (large results)
Grep results can flood context. Use `ctx_execute(language: "shell", code: "grep ...")` to run searches in sandbox. Only your printed summary enters context.

## Tool selection hierarchy

1. **GATHER**: `ctx_batch_execute(commands, queries)` — Primary tool. Runs all commands, auto-indexes output, returns search results. ONE call replaces 30+ individual calls.
2. **FOLLOW-UP**: `ctx_search(queries: ["q1", "q2", ...])` — Query indexed content. Pass ALL questions as array in ONE call.
3. **PROCESSING**: `ctx_execute(language, code)` | `ctx_execute_file(path, language, code)` — Sandbox execution. Only stdout enters context.
4. **WEB**: `ctx_fetch_and_index(url, source)` then `ctx_search(queries)` — Fetch, chunk, index, query. Raw HTML never enters context.
5. **INDEX**: `ctx_index(content, source)` — Store content in FTS5 knowledge base for later search.

## Subagent routing

When spawning subagents (Agent/Task tool), the routing block is automatically injected into their prompt. Bash-type subagents are upgraded to general-purpose so they have access to MCP tools. You do NOT need to manually instruct subagents about context-mode.

## Output constraints

- Keep responses under 500 words.
- Write artifacts (code, configs, PRDs) to FILES — never return them as inline text. Return only: file path + 1-line description.
- When indexing content, use descriptive source labels so others can `ctx_search(source: "label")` later.

## ctx commands

| Command | Action |
|---------|--------|
| `ctx stats` | Call the `ctx_stats` MCP tool and display the full output verbatim |
| `ctx doctor` | Call the `ctx_doctor` MCP tool, run the returned shell command, display as checklist |
| `ctx upgrade` | Call the `ctx_upgrade` MCP tool, run the returned shell command, display as checklist |
