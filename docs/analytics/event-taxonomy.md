# WireOps Event Taxonomy (PRD 3.4)

All telemetry is local-only (localStorage counters + Dexie), no PII, no network.
Source of truth for event code: `apps/web/src/lib/telemetry.ts`.
Metric compute helpers: `apps/web/src/lib/productMetrics.ts`.

## Versioning rule

- Current schema version: `TELEMETRY_SCHEMA_VERSION = 1` (stored at
  `wireops-telemetry-schema-version` in localStorage so future migrations are
  detectable).
- **Events are never renamed or repurposed.** If an event's meaning changes,
  the old event is frozen and a new event with a `_v2` suffix is added
  (e.g. `demo_start_v2`). Dashboards must read both and document the cutover.

## Events

| Event | Trigger | Surface | Version | Added in |
|---|---|---|---|---|
| `land` | App init (`initTelemetry()` on startup) | App shell | 1 | Phase 1.1 |
| `demo_start` | User starts the guided demo / first-run flow | Landing / first-run | 1 | Phase 1.1 |
| `scenario_start` | A scenario is loaded into a modality view | Scenario picker / canvas | 1 | Phase 1.1 |
| `validate_attempt` | Explicit "Validate" button pressed (commit attempt) | Canvas / slider / dnd | 1 | Phase 1.1 |
| `validate_success` | Validation passes with `commit: true` and `isValid` | Validation pipeline | 1 | Phase 1.1 |
| `tutorial_complete` | Guided tutorial finished | First-run tutorial | 1 | Phase 1.1 |
| `recommendation_shown_debrief` | Recommendation card rendered (deduped per surface open) | Post-validation debrief | 1 | Phase 3.2 |
| `recommendation_click_debrief` | Recommendation card clicked | Post-validation debrief | 1 | Phase 3.2 |
| `recommendation_shown_home` | Recommendation card rendered (deduped per surface open) | Home / landing | 1 | Phase 3.2 |
| `recommendation_click_home` | Recommendation card clicked | Home / landing | 1 | Phase 3.2 |

Crash-free sessions are tracked separately (`wireops-telemetry-sessions`):
`total` sessions and `errored` sessions (uncaught error or unhandled rejection).
Crash-free rate = `(total - errored) / total`. Added in Phase 0.5.

## Funnel definitions

### Activation funnel
`land` → `demo_start` → `validate_success`

Each step reports its raw count plus conversion % from the previous step.
Counters are cumulative per device (not per-user sessions), so conversion is
an approximation, suitable for trend direction rather than absolute cohorts.

### Recommendation CTR (per surface)
For each surface `s` in {`debrief`, `home`}:
`CTR(s) = recommendation_click_s / recommendation_shown_s`
Impressions are deduped per surface open. Reported as `null`/"—" when there
are no impressions.

## Retention metric definitions (local data)

Derived from Dexie `xpEvents` day buckets (any XP event counts as activity).

- **D1 retention (approx.):** activity occurred on the calendar day
  immediately after the first active day on this device. `null` until at
  least one full day has elapsed since first activity.
- **W1 retention (approx.):** activity occurred on any day 7–13 (inclusive)
  after the first active day. `null` until 7 days have elapsed.

**Limitation:** all data is guest/device-scoped. A user on two devices is two
"users"; clearing browser storage resets the cohort. These are explicitly
labeled "this device only" in the admin panel. Proper server-side cohorting
(multi-device, account-keyed) is deferred as future work until a real
analytics backend exists — currently out of scope per the static-site,
no-backend-required deployment model.

## North-star metric: Weekly Validated Scenarios (WVS)

`WVS = count of xpEvents in the trailing 7 days whose reason starts with
"Validated scenario:"` (i.e. XP awarded via `handleValidateScenario` /
`awardScenarioXP` with a validation reason). Validation history lives in
Dexie `xpEvents`; raw attempts (including failures) live in the
`validationAttempts` table.
