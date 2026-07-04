# Paid-Content Packaging: Tier Split + Server-Served Pro Definitions

Task 4.6 (Phase 4 monetization). This document describes how WireOps splits
scenario content into a free tier (always in the client bundle, always works
offline) and a pro tier (definitions served only to entitled, authenticated
users by a Pages Function).

## Goals and non-goals

Goals:

- Free content ALWAYS works offline and unauthenticated. Free scenarios stay in
  the client bundle exactly as today.
- Pro scenario DEFINITIONS (scene payload, success criteria, objective
  resolution config) never ship in the client bundle. The server is the
  security boundary; the client entitlement store remains a UX gate only.
- A locked, never-fetched pro scenario must not break the picker, free-content
  loads, or validation of free scenarios.
- CI proves the split holds on every build (bundle-leak check).

Non-goals (owned by Task 4.8):

- Picker UX for locked cards, upsell CTAs, loading states. This task ships only
  the mechanism plus a minimal fetch-and-register helper.

## Tier metadata vs definition

`ScenarioCard` (packages/scenarios/src/types.ts) gains an optional
`tier?: "free" | "pro"` field. Absent means `"free"`; every existing scenario
is free by default and nothing changes for them.

What MAY ship in the client bundle for a pro scenario (locked-card metadata,
so the picker can render a locked card): id, title, description, category chip,
modality, `tier: "pro"`. This lives in `packages/scenarios/src/proIndex.ts` as
`PRO_SCENARIO_INDEX` and is exported from the package. It contains NO scene, NO
success criteria, NO objectives, NO hints, NO briefing/integration copy.

What must NOT ship in the client bundle: the scenario definition — scene
payload, success criteria, objective rules, objectives, hints, feedback,
briefing/activation/demonstration/integration copy.

Pro scenario ids are NOT statically registered in the client. Scenario ids are
dynamic in the current architecture: `registerScenarioIds` (in
`packages/core/src/types/simulation.ts`) is populated at registration time.
(The legacy `SCENARIO_IDS` const referenced by older docs no longer exists —
the runtime registry replaced it.) A pro id becomes a valid `ScenarioId` the
moment its definition is fetched and merge-registered.

## Server layout

Pro definitions live in `apps/web/functions/content/` as TypeScript modules.
These compile ONLY into the Pages Functions worker (wrangler bundles the
`functions/` tree); they are never imported from client code (`apps/web/src`
or any package). The directory is not underscore-prefixed, so it sits in the
routable tree, but its modules export no `onRequest*` handlers — Pages creates
no route for them and requests to `/content/*` fall through to static assets.

- `apps/web/functions/content/types.ts` — wire types (`ProScenarioContent`,
  `ObjectiveRule`) plus the `PRO_CONTENT_MARKER` string constant used by the
  CI leak check. Minimal structural node/edge types are duplicated here rather
  than imported from `@wireops/core` so the worker bundle never pulls in
  client/React code.
- `apps/web/functions/content/pro-demo-multi-region-failover.ts` — one demo
  pro definition (canvas modality, blueprint-compliant).
- `apps/web/functions/content/index.ts` — id -> definition registry consumed
  by the endpoint (`getProContentDefinition(id)`).

## Serving endpoint: `apps/web/functions/api/content/[id].ts`

GET only. Mirrors the style of `api/billing/entitlement.ts` but differs in
policy because this endpoint serves the paid asset itself:

1. `requireSession` — no valid session returns 401 (unlike the entitlement
   read, which returns a free payload; here there is nothing safe to serve).
2. Read the entitlement row for the session email (same D1 read pattern as
   `api/billing/entitlement.ts`, extracted to
   `_shared/entitlementDb.ts` so both endpoints share one query) and compute
   `isEntitled(row, Date.now())` server-side.
   - `isMissingSchemaError` (billing migration not applied) -> 503. The
     entitlement READ degrades to free-200 because the app must stay usable;
     the content endpoint instead degrades to "unavailable" because serving
     the paid asset without a verifiable entitlement would be a leak.
   - Not entitled -> 403.
3. Unknown id -> 404 (checked after the entitlement gate so unauthenticated or
   unentitled callers cannot probe the pro catalog).
4. Entitled + known id -> `200 { ok: true, data: ProScenarioContent }`.

The decision order (session -> schema -> entitlement -> id) is extracted as a
pure function in `_shared/proContentGate.ts` so vitest can exercise it without
a Workers runtime.

## Objective resolution over the wire

Free scenarios resolve objectives with `objectiveResolver` functions. Functions
cannot cross a JSON boundary, and `buildObjectiveCompletionMap` marks every
objective incomplete when no resolver exists — so a served definition without
resolution config could never validate.

Resolution therefore ships INSIDE the served definition as declarative rules:

```ts
interface ObjectiveRule {
  metric: keyof ObjectiveContext;      // e.g. "ec2Count", "uptime", "hasMonitor"
  op: "gte" | "lte" | "eq";
  value: number | boolean;
}
// objectiveRules: Record<objectiveId, ObjectiveRule[]>  (rules AND-ed)
```

The client ships only a generic rule interpreter (`buildRuleResolver` in
`apps/web/src/lib/proContent.ts`) that converts rules into an
`ObjectiveResolverFn` at registration time. The interpreter contains no
scenario content; the rules — the actual success knowledge — arrive only with
the served definition. No client-side resolver entry exists for pro scenarios
before fetch.

## Runtime registration (merge, not replace)

`registerScenarioDefinitions` in `packages/core/src/stores/scenarioRegistry.ts`
REPLACES the registry snapshot (and `registerScenarioIds` clears the id set) —
correct for startup, catastrophic for post-load registration: re-registering a
single pro card would wipe every free scenario.

This task adds an additive path:

- `appendScenarioIds(ids)` in `types/simulation.ts` — adds ids without
  clearing.
- `mergeScenarioDefinitions(registrations)` in `scenarioRegistry.ts` — builds a
  NEW snapshot from the existing maps plus the new entries (immutably; the old
  snapshot objects are never mutated).
- `registerAdditionalScenarios(cards)` in `useScenarioStore.ts` — merge +
  refresh the store catalog. Exported from `@wireops/core`.

`registerScenarios` (startup path, fed by `import "@wireops/scenarios"` in
`apps/web/src/main.tsx`) is unchanged.

## Client flow

Entitled user opens a locked scenario (Task 4.8 UX) ->
`loadProScenario(id): Promise<boolean>` in `apps/web/src/lib/proContent.ts`:

1. `fetch("/api/content/<id>", { credentials: "include" })`.
2. Any non-OK response (401/403/404/503) or network/parse/shape failure returns
   `false`. The helper never throws; failure means the card simply stays
   locked (free content is unaffected).
3. On success: validate the payload shape, build the rule resolver, call
   `registerAdditionalScenarios([definition])`, cache the full card in a
   module-level map (`getLoadedProScenario(id)`) so Task 4.8 can hand the
   scene to the canvas, and return `true`.

XP semantics are untouched: a registered pro scenario validates through the
exact same `validateScenario` pipeline, and XP is still awarded only inside
`handleValidateScenario` when `commit && result.isValid`.

Safety of the never-fetched state: the pro id is absent from
`scenarioCategories` and from the registry, `getScenarioDefinition` returns
`undefined` for unknown ids (it only guards against a fully EMPTY catalog),
and `validateScenario` logs a warning and returns an invalid result for
unknown ids — nothing crashes.

## CI bundle-leak check

`scripts/check-pro-bundle.mjs` scans every `apps/web/dist/**/*.js` for
pro-definition marker strings:

- the `PRO_CONTENT_MARKER` prefix (`wireops-pro-content`), which every server
  definition module embeds; and
- distinctive content strings from each pro definition (briefing/scene copy
  that exists nowhere in free content or locked-card metadata — deliberately
  NOT the scenario id or title, which legitimately ship as metadata).

Any hit fails the build with the offending file list. The script is wired into
`.github/workflows/ci.yml` immediately after the "Bundle budget" step, so it
runs against the same fresh `pnpm build` output. Detection is proven by
temporarily importing the definition from client code and observing the
failure (see Task 4.6 verification).

## Threat model notes

- Client is never the security boundary: entitlement is enforced server-side
  on every content request; the client store/tier is cosmetic.
- A tampered client (forced `tier: "pro"`, patched picker) still cannot obtain
  a definition without a valid session cookie and a server-verified
  entitlement row.
- Served definitions are per-request and not cached in localStorage; a
  downgraded user loses access on next session (no persisted pro state).
