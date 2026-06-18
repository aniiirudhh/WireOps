# WireOps — Product Requirements Document (PRD)

| Field | Value |
|---|---|
| Version | 1.0 |
| Date | 2026-06-10 |
| Owner | Anirudh Bohra |
| Status | Draft for approval |
| Supersedes | goal.md (audit workplan — remains as engineering tracker) |

---

## 1. Executive Summary

WireOps is a gamified, browser-based learning simulator for cloud architecture, DevOps,
Docker/Kubernetes, CI/CD, security, and MLOps. Learners solve scenario-based challenges
across four interaction modalities (canvas wiring, slider tuning, drag-and-drop
classification, quizzes), validate their solutions manually, and earn XP.

This PRD takes WireOps from a strong prototype to a **monetizable freemium/B2B product**
with hosted accounts, real-time collaborative canvas sessions, classroom/team features,
and certification-grade progress tracking — delivered in six phases over an estimated
9–12 months of part-time or 4–6 months of full-time development.

### Strategic decisions (locked)
1. **Business model:** Freemium B2C + B2B (teams/classrooms). Free tier is generous;
   paid unlocks advanced tracks, certificates, team features, collab sessions.
2. **Architecture:** Cloudflare-native hosted product (Pages + Functions + D1 +
   Durable Objects). Local-first fallback retained for the free tier.
3. **Content:** Blueprint-based ("redesigned") scenarios are canonical. Legacy
   scenario generations are archived and migrated or retired.
4. **Collaboration:** Real-time shared canvas is a core differentiator, not an add-on.

### Resolved contradictions (previously open)
- *Client-side XP vs paid certificates:* free tier keeps local-first XP; paid tier
  progress is server-authoritative (D1), validated server-side. A cert is only issued
  from server-recorded validations.
- *"Local fallback must always work" vs paid gating:* the rule is scoped — **free
  content always works offline/unauthenticated**. Paid content requires an active
  session. CLAUDE.md non-negotiable amended accordingly.
- *Real-time collab on static-first stack:* Durable Objects + WebSockets adopted in
  Phase 5; cost model and abuse controls included.

---

## 2. Problem Statement & Opportunity

### Problem
Learning cloud/DevOps today means passive video courses or expensive cloud sandboxes
with real billing risk. There is no consequence-free, *interactive* environment where a
learner wires up a VPC, breaks it, and understands why — let alone does so with a
teammate or instructor watching live.

### Target users (personas)
| Persona | Description | Willingness to pay |
|---|---|---|
| **Self-learner Sam** | Career-switcher or junior dev studying for cloud roles/certs | Low individually; converts on cert prep tracks |
| **Instructor Ana** | Bootcamp/university instructor needing hands-on labs without AWS bills | High — B2B classroom seats |
| **Team-lead Tariq** | Eng manager onboarding juniors to infra concepts | High — B2B team seats |
| **Hobbyist Hana** | Curious dev exploring K8s/MLOps casually | Free tier; advocacy value |

### Differentiators
1. Zero-risk, zero-setup simulation (no cloud account, no billing surprises).
2. Pedagogy-grounded content (Merrill's First Principles — problem, activation,
   demonstration, application, integration) baked into every scenario.
3. Multi-modal learning (build / tune / classify / recall) matched to objective type.
4. Real-time collaborative canvas — instructor-led or pair-learning sessions (Phase 5).

### Non-goals (explicitly out of scope for v1.x)
- Real cloud provisioning or integration with live AWS/GCP/Azure accounts.
- Mobile-native apps (responsive web only; PWA install acceptable).
- User-generated scenario marketplace (revisit post-PMF).
- AI-generated dynamic scenarios (revisit Phase 6+).

---

## 3. Success Metrics

### North star
**Weekly Validated Scenarios (WVS)** — count of scenario validations passing with
`commit: true` per week. Measures actual learning activity, not vanity traffic.

### Phase-gated KPIs
| Metric | Phase 2 exit | Phase 4 exit | Phase 6 exit |
|---|---|---|---|
| Activation (signup → first validated scenario) | ≥ 40% | ≥ 55% | ≥ 60% |
| W1 retention | ≥ 20% | ≥ 30% | ≥ 35% |
| Scenarios completed / active user / week | ≥ 2 | ≥ 3 | ≥ 4 |
| Free → paid conversion | — | ≥ 2% | ≥ 4% |
| B2B pilot classrooms | — | 2 | 10 |
| Crash-free sessions | ≥ 99% | ≥ 99.5% | ≥ 99.5% |
| Lighthouse performance (p75) | ≥ 85 | ≥ 90 | ≥ 90 |

### Quality gates (every phase, enforced in CI)
- Typecheck + unit tests green; coverage ≥ 80% on engine packages (core, auth).
- E2E suite green on the critical loop (browse → load → solve → validate → XP).
- No high/critical findings in dependency audit affecting shipped bundle.
- Bundle size budget: initial JS ≤ 350 KB gzip (excluding lazy chunks).

---

## 4. Software Development Life Cycle Framing

Each phase below follows the same internal cycle:

1. **Requirements** — user stories + acceptance criteria (in this PRD).
2. **Design** — technical design note per epic (`docs/design/<epic>.md`), reviewed
   before implementation. UX mocks for any new surface.
3. **Implementation** — TDD on engine code; conventional commits; feature branches;
   PR review (self-review checklist minimum; CI gates mandatory).
4. **Testing** — unit (Vitest), integration (store/adapter level), E2E (Playwright),
   manual exploratory pass on staging.
5. **Deployment** — staging (Cloudflare Pages preview) → production. Feature flags
   for risky surfaces. Rollback = redeploy previous build (static) / migration
   down-scripts (D1).
6. **Maintenance** — error telemetry triage weekly; dependency updates monthly;
   security review per release that touches auth/payments.

**Environments:** `local` (Vite + wrangler dev + local D1) → `staging` (Pages preview
branch, staging D1) → `production`. Secrets only in Cloudflare env bindings, never in repo.

---

## 5. Phase Plan Overview

| Phase | Name | Theme | Duration (FT est.) | Exit gate |
|---|---|---|---|---|
| 0 | Foundation Hardening | Pay down audit debt, infra discipline | 2–3 wks | All gates in §3 green; staging env live |
| 1 | Core Loop Excellence | Make solo learning loop excellent | 4–5 wks | E2E green; content canon migrated; onboarding flow shipped |
| 2 | Accounts & Progress | Server-authoritative identity + progress | 3–4 wks | Cross-device sync works; activation ≥ 40% |
| 3 | Engagement & Retention | Streaks, recommendations, analytics | 3–4 wks | W1 retention ≥ 30% on cohort |
| 4 | Monetization | Billing, entitlements, paid content, certs | 4–6 wks | First paying customer; conversion instrumented |
| 5 | Collaboration & B2B | Real-time canvas, classrooms, teams | 6–8 wks | 2 pilot classrooms live |
| 6 | Scale & Polish | Perf, i18n-readiness, content velocity | ongoing | KPI targets §3 |

Phases 0–2 are strictly sequential. 3 and 4 can partially overlap. 5 requires 4
(entitlements gate collab seats).

---

## 6. Phase 0 — Foundation Hardening

**Goal:** the codebase, pipeline, and data layer are trustworthy enough to build a
business on. Mostly engineering; minimal user-visible change.

### Epics & requirements

**0.1 CI/CD maturity**
- ✅ CI runs build/typecheck/test (landed). Add: Playwright E2E job, bundle-size
  budget check, dependency audit (fail on high/critical in shipped deps).
- Staging deployment on every PR (Pages preview); production deploy only from `main`
  via tagged release. `dev.py deploy` retired in favor of CI deploys.
- D1 migrations as versioned SQL files in repo (`migrations/`), applied via wrangler
  in CI. **No more ad-hoc schema.** Baseline migration captures current prod schema
  including `auth_rate_limits`.

**0.2 Test debt**
- Adapter fallback chain tests (cloudflare → inMemory swap on endpoint-unavailable).
- Playwright E2E: signup-less guest flow → load scenario → solve (one per modality)
  → validate → XP appears → reload persists.
- Coverage reporting wired to CI; ratchet, never regress.

**0.3 Security baseline (carry-over)**
- ✅ Rate limiting, origin checks, debug-code gating (landed).
- Add: structured audit log for auth events in D1; session revocation on role change;
  security headers verified by automated check in CI; threat-model doc
  (`docs/security/threat-model.md`) — required before Phase 4 payments work.

**0.4 Content canon migration (decision: redesigned = canonical)**
- Inventory all scenarios; tag `blueprint` vs `legacy`.
- Legacy scenarios with a redesigned equivalent: removed from picker (kept in git
  history only). Legacy without equivalent: queued for migration in Phase 1.
- One scenario registration path; lint rule/test fails CI if a scenario lacks
  blueprint fields (briefing, activation, demonstration, integration) — new content
  cannot regress.

**0.5 Observability v0**
- Client error telemetry (privacy-respecting, e.g., self-hosted or Cloudflare-native;
  no PII in events). Server: Functions logs + alarms on 5xx rate.
- Definition of "crash-free session" instrumented now so later KPIs have a baseline.

### Acceptance criteria (phase exit)
- [ ] CI blocks merge on: typecheck, unit, E2E, coverage ratchet, bundle budget, audit.
- [ ] Staging env with its own D1 + secrets; promoted-build deploy flow documented.
- [ ] Migrations directory is the single source of schema truth.
- [ ] Scenario catalog contains zero unflagged legacy entries.

---

## 7. Phase 1 — Core Loop Excellence

**Goal:** a first-time visitor reaches an "aha" within 3 minutes and the solo loop is
delightful end-to-end. This phase decides whether anything later matters.

### Epics & requirements

**1.1 First-run experience**
- Story: *As a new visitor, I understand what WireOps is and complete my first
  validated scenario within 3 minutes without creating an account.*
- Guided first scenario (extends existing `canvas-demo` auto-load): coach marks on
  node palette, connection gesture, Validate button. Dismissible, never reappears.
- Landing → "Try it now" goes straight into the guided scenario (no picker detour).
- Acceptance: activation funnel instrumented (land → start → validate); tutorial
  completion ≥ 60% of those who start it.

**1.2 Scenario player polish**
- Merrill phases enforced in UX: demonstration must be opened (or explicitly skipped)
  before first Validate on a scenario — counters "spam Validate" failure mode while
  respecting manual-first validation (XP rules unchanged).
- Failure remediation: after 2 failed validations, offer targeted hint tied to the
  failing criterion (data already in `feedback`).
- Debrief (integration) panel: completion stats, next-scenario CTA (exists), plus
  "review what you built" snapshot.

**1.3 Content migration & velocity**
- Migrate/retire all queued legacy scenarios (from 0.4) to blueprint format.
- Target catalog at phase exit: ≥ 8 domains × ~8 scenarios, modality mix per
  blueprint (~3 canvas / 2 slider / 2 dnd / 1 quiz per domain).
- Authoring DX: `pnpm new:scenario` scaffold generating a blueprint-compliant stub
  + registration; schema validation in CI.

**1.4 Accessibility & responsive**
- WCAG 2.1 AA on scenario player and picker: keyboard path for slider/dnd/quiz
  (canvas gets documented keyboard alternatives), focus management in modals,
  contrast audit on both themes.
- Defined behavior < 768 px: slider/dnd/quiz fully usable; canvas read-only with
  "best on desktop" notice (current MobileBanner formalized).

**1.5 PWA completion**
- ✅ Manifest + icon (landed). Add service worker: precache app shell + scenario
  data; stale-while-revalidate; update toast on new version. Free tier fully usable
  offline (per resolved contradiction).

### Acceptance criteria
- [ ] New-visitor E2E: land → guided scenario → validate → XP, no account, < 3 min.
- [ ] 100% of picker-visible scenarios are blueprint-compliant (CI-enforced).
- [ ] Keyboard-only completion possible for slider/dnd/quiz scenarios.
- [ ] Offline reload works for free content.

---

## 8. Phase 2 — Accounts & Progress

**Goal:** identity and progress become real. A learner can switch devices and keep
everything; the business gains a user record to build on.

### Epics & requirements

**2.1 Auth productization**
- Email-code auth (exists) hardened to product grade: branded email template,
  resend flow, session list + "log out everywhere," account deletion (GDPR-grade:
  erases D1 user, sessions, progress; export-before-delete JSON).
- Optional OAuth (GitHub/Google) — design for it now, ship if time allows.
- Roles simplified for product reality: `learner` (default), `instructor`, `admin`
  (internal only, server-checked from this phase on — supersedes cosmetic-admin
  decision once D1 enforces it).

**2.2 Server-authoritative progress**
- New D1 tables: `progress` (xp, level, per-scenario completion, attempt counts),
  `xp_events` (append-only ledger mirroring Dexie schema).
- Sync protocol via `SyncAdapter` boundary (exists): local Dexie remains source of
  truth offline; on auth, two-way reconcile (server wins on conflicts for completion;
  XP merged via ledger union, deduped by event id).
- Anti-tamper: server recomputes XP from its own ledger; client-claimed totals never
  trusted. Local-only (guest) XP can be imported once at first signup, capped and
  flagged `unverified` (cannot count toward certificates).

**2.3 Privacy & compliance**
- Privacy policy + ToS pages; cookie disclosure (only session cookie, no trackers).
- Data inventory doc; PII confined to `users` table (email only).
- Telemetry remains anonymous for guests; keyed to user id post-consent for accounts.

**2.4 Supabase decommission decision**
- Cloudflare D1 is the only backend. Supabase sync adapter + analytics panel either
  (a) deleted, or (b) rewritten against D1 — decide in design review; default delete.
  Removes the half-configured second backend flagged in the audit.

### Acceptance criteria
- [ ] Same account on two devices shows identical progress within one sync cycle.
- [ ] Account deletion verifiably purges all user rows (test in staging).
- [ ] Server XP ledger is authoritative; tampered client totals never propagate.
- [ ] Exactly one backend stack remains in the repo.

---

## 9. Phase 3 — Engagement & Retention

**Goal:** learners come back. Convert the existing dormant data (Dexie sessions,
xpEvents) into retention mechanics.

### Epics & requirements

**3.1 Progression system v2**
- Streaks (daily learning streak; timezone-safe; freeze token earned weekly).
- Skill tree per domain: scenarios unlock in pedagogical order (`connects_to` graph
  already in content); visual map of domain mastery.
- Badges: domain completion, modality mastery, streak milestones. (Player panel
  non-negotiable respected: progress-bar mode stays; streaks/badges live in a
  dedicated Profile/Journey screen, not the panel.)

**3.2 Recommendations**
- "Next best scenario" on debrief + home: rule-based v1 (uncompleted prerequisites →
  weakest domain → newest content). No ML needed.
- Weekly email digest (account holders, opt-in): streak status, recommended scenario.

**3.3 Learning analytics (user-facing)**
- Journey screen: per-domain completion %, retry counts, weakest objectives
  (computed from validation feedback history), time-to-validate trends.
- Data already captured locally; surface it. Server-side for account holders.

**3.4 Product analytics (internal)**
- Funnel + retention dashboards from telemetry (activation, D1/W1 retention, WVS).
- Event taxonomy doc; events versioned.

### Acceptance criteria
- [ ] Streak survives offline day + device switch correctly.
- [ ] Journey screen renders for both guest (local data) and account (server data).
- [ ] Recommendation click-through measured; baseline recorded for §3 KPIs.

---

## 10. Phase 4 — Monetization

**Goal:** revenue. Freemium B2C with B2B-ready entitlements.

### Pricing model (v1 hypothesis — validate with pilot users)
| Tier | Price | Includes |
|---|---|---|
| Free | $0 | All beginner domains, core modalities, local + synced progress |
| Pro | ~$9/mo or ~$72/yr | Advanced tracks (security, MLOps, platform eng), certificates, journey analytics, priority content |
| Team/Edu | ~$6/seat/mo (min 5) | Everything in Pro + classroom dashboard, assignments, collab sessions (Phase 5), SSO later |

### Epics & requirements

**4.1 Billing infrastructure**
- **Dodo Payments** as Merchant of Record (Checkout Sessions + hosted Customer
  Portal) — no card data ever touches WireOps, and Dodo (not WireOps) is the seller
  of record, so it remits global sales tax/VAT across 190+ countries. This removes
  the tax-registration burden a direct-Stripe integration would have imposed.
- Checkout: server creates a Checkout Session (`product_cart` → `checkout_url`) via
  the `dodopayments` SDK and redirects; `return_url` lands back in-app. Test mode via
  `environment: 'test_mode'` (`test.dodopayments.com`) gated by env, live otherwise.
- Webhook handler (Pages Function) → `entitlements` table in D1. Follows the
  **Standard Webhooks** spec: HMAC-SHA256 verification of the `webhook-id` /
  `webhook-timestamp` / `webhook-signature` headers against the dashboard webhook
  secret; idempotent on `webhook-id`; replay-safe (timestamp window + dedupe table).
  Tracked events: `subscription.active`, `subscription.renewed`, `subscription.on_hold`,
  `subscription.cancelled`, `subscription.failed`, `payment.succeeded`, `payment.failed`.
- Failed renewal moves the subscription to `on_hold` (Dodo has no separate "grace"
  primitive); WireOps policy keeps the entitlement active for a 7-day grace window
  during `on_hold`, then revokes. Reactivation is owner/customer-driven via the
  Customer Portal (Update Payment Method).
- Subscription management (cancel, plan change, payment method, invoices, license
  keys) is delegated to the hosted **Customer Portal** (static link or a server-created
  portal session) — no billing UI built in-app.
- Entitlement check: server-side on content fetch for paid scenarios; client gate is
  UX only, never security.

**4.2 Paid content packaging**
- Scenario metadata gains `tier: free | pro`. Paid scenario *definitions* (success
  criteria, resolvers) served from API for entitled users only — cannot ship in the
  public bundle, else "paid" is fiction. Free scenarios stay in-bundle (offline rule).
- Engineering note: this splits the scenarios package into `free` (bundled) and
  `pro` (served). Registry already supports runtime registration — design doc required.

**4.3 Certificates**
- Per-track certificate on completing all track scenarios with server-verified
  validations. Signed (HMAC) shareable verification URL (`/cert/<id>` public page).
- Only `verified` (server-recorded, entitled) completions count.

**4.4 Security review (mandatory gate)**
- External-eyes or structured self-review against threat model before launch:
  Dodo webhook forgery, entitlement bypass, cert forgery, IDOR on progress endpoints.
- Rate limiting extended to all new endpoints.

### Acceptance criteria
- [ ] Dodo test-mode E2E: checkout session → `subscription.active` webhook →
      entitlement active → paid scenario loads → cancel/`on_hold` → grace → revoked.
- [ ] Webhook handler rejects unsigned / bad-signature / replayed payloads (test).
- [ ] Paid scenario definitions absent from public JS bundle (CI check).
- [ ] Cert verification URL validates and revokes correctly.
- [ ] Security review sign-off documented.

---

## 11. Phase 5 — Collaboration & B2B

**Goal:** the core differentiator — real-time shared canvas — plus the classroom
features that make Edu/Team tiers sellable.

### Epics & requirements

**5.1 Real-time collaborative canvas (core)**
- Tech: Cloudflare Durable Objects, one DO per session, WebSocket fan-out.
- Session model: host creates session for a scenario → invite link/code → up to 10
  participants. Roles: host (can validate), participant (can edit per host setting),
  observer (read-only).
- Sync: operation-based (node add/move/remove, edge add/remove, config change) over
  the existing clean `ScenePayload`; server is ordering authority; last-write-wins
  per entity (CRDT not required at 10-participant scale — revisit if >25).
- Presence: cursors, selection highlights, participant list (the deleted collab
  store's UX, rebuilt with a real transport).
- XP rule preserved: validation by host awards XP to all *authenticated*
  participants present at validate time, server-recorded.
- Abuse/cost controls: sessions are an entitled (Team/Pro) feature; idle timeout
  15 min; max session 4 h; DO usage metered and alerted.

**5.2 Classroom (Instructor persona)**
- Instructor dashboard: create class, invite by link, assign scenario sets with due
  dates, view per-student progress/attempts (consent disclosed at join).
- Live class mode = collab session with instructor as host + "follow me" view.

**5.3 Team features (B2B)**
- Org entity in D1; seat management tied to Dodo subscription quantity; member invite/removal;
  org-level progress reporting (aggregate only by default).

**5.4 Internal admin (real this time)**
- Server-checked admin role (from 2.1) + minimal internal dashboard: user lookup,
  entitlement override, content flags. Replaces the deleted Supabase panel.

### Acceptance criteria
- [ ] Two browsers co-edit a canvas with < 500 ms perceived latency; reconnect
      within 10 s restores state.
- [ ] Validation in a session awards XP exactly once per participant (test).
- [ ] Instructor assigns a set; student completes; dashboard reflects within a minute.
- [ ] DO cost per active session measured and within unit-economics doc targets.

---

## 12. Phase 6 — Scale & Polish (ongoing)

- **Performance:** route-level code splitting audit, canvas virtualization for large
  scenes, p75 Lighthouse ≥ 90 maintained, RUM dashboards.
- **Content velocity:** editorial calendar (≥ 4 new scenarios/month), community
  feedback loop on scenario quality (rating prompt post-debrief), data-driven content
  fixes (highest-failure objectives reviewed monthly).
- **i18n readiness:** string extraction pass; no hardcoded copy in components;
  actual translations only on demonstrated demand.
- **Reliability:** SLO doc (99.9% availability on Functions/DO paths), incident
  runbook, status page.
- **Roadmap candidates (explicitly deferred):** scenario marketplace, AI-assisted
  hint generation, AI scenario authoring copilot, native mobile, SSO/SAML for
  enterprise, real-cloud "graduation" labs.

---

## 13. Cross-Cutting Requirements (all phases)

### 13.1 Engineering standards
- TypeScript strict; immutability defaults; files ≤ 800 lines; no `console.log` in
  shipped code (build-stripped + lint).
- Conventional commits; PRs small and single-purpose; design doc before any epic
  touching auth, payments, or realtime.
- CLAUDE.md non-negotiables remain binding, as amended:
  - Manual-first validation; XP only in `handleValidateScenario` (extended in 5.1 to
    its server-side session equivalent — same single-pipeline rule).
  - Free content must always work without backend/offline.
  - Player panel stays progress-bar mode; new mechanics get their own surfaces.

### 13.2 Security (continuous)
- Per-release checklist: input validation at every boundary (zod), parameterized D1
  queries only, rate limits on all POSTs, secrets in CF bindings only, dependency
  audit, headers check.
- Annual (or pre-major-launch) full threat-model refresh.

### 13.3 Testing pyramid (target shape)
- Unit: engine, stores, resolvers, Functions handlers (Miniflare) — bulk of tests.
- Integration: sync reconcile, entitlement flows, webhook idempotency.
- E2E (Playwright): guest loop, account loop, purchase loop (Dodo test mode), collab
  smoke (two contexts).
- Load: DO session soak test before Phase 5 ship.

### 13.4 Documentation
- `docs/design/` — one note per epic. `docs/security/` — threat model, checklists.
- `docs/runbooks/` — deploy, rollback, incident, D1 migration.
- CLAUDE.md and this PRD updated in the same PR as any decision change.

---

## 14. Risks & Mitigations

| # | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| 1 | Solo-builder bandwidth vs scope | High | High | Strict phase gates; cut Phase 5 scope (collab) before cutting Phase 1 quality; each phase ships standalone value |
| 2 | Paid-content bundle leak makes Pro tier fiction | Medium | High | 4.2 server-served definitions + CI bundle check from day one of Phase 4 |
| 3 | D1/DO platform limits at scale | Low–Med | Medium | Unit-economics doc in Phase 5; adapter boundaries keep storage swappable |
| 4 | Content quality plateau (engine ≫ content) | Medium | High | Blueprint CI enforcement; failure-rate-driven content reviews (Phase 6) |
| 5 | Retention mechanics feel gimmicky to senior devs | Medium | Medium | Streaks/badges opt-out; analytics (Journey) positioned as the "serious" hook |
| 6 | Dodo/webhook bugs cause entitlement drift | Medium | High | Standard-Webhooks signature verify + idempotency on `webhook-id`, reconciliation cron, `on_hold` grace window, test-mode E2E in CI |
| 7 | Real-time scope balloons (CRDT rabbit hole) | High | Medium | LWW + server ordering, 10-participant cap, explicit "no CRDT until >25" rule |
| 8 | Compliance gaps once payments + minors (Edu) involved | Medium | High | Phase 2 privacy work front-loaded; Edu consent flow in 5.2; legal review before Edu launch |

---

## 15. Release & Communication Plan

- **Versioning:** semver-ish marketing versions per phase exit (v0.x → v1.0 at
  Phase 4 launch). Changelog page in-app.
- **Beta program:** Phase 2 exit opens a public beta with feedback widget; Phase 4
  launches publicly (ProductHunt/HN/dev communities) with free tier as the hook.
- **B2B pipeline:** Phase 4 onward, direct outreach to 10 bootcamps/instructors for
  Phase 5 pilots (2 committed = Phase 5 exit gate).

---

## 16. Approval & Change Control

- This PRD is the product source of truth; goal.md remains the engineering tracker
  and must reference PRD section numbers.
- Changes to locked decisions (§1) or non-negotiables (§13.1) require an explicit
  decision entry appended to §17 with date and rationale.

## 17. Decision Log

| Date | Decision | Rationale |
|---|---|---|
| 2026-06-10 | Monetizable freemium/B2B | Owner choice |
| 2026-06-10 | Keep Cloudflare backend; D1 only (Supabase to be decommissioned, final call in 2.4) | One stack; audit finding |
| 2026-06-10 | Redesigned/blueprint content canonical; legacy archived or migrated | Consistency over volume |
| 2026-06-10 | Real-time collab is core (Phase 5, Durable Objects) | Differentiator; owner choice |
| 2026-06-10 | Free-tier offline guarantee scopes the "local fallback" non-negotiable | Resolves paid-gating contradiction |
| 2026-06-10 | Server-authoritative XP for accounts; guest XP importable once as `unverified` | Resolves cert-integrity contradiction |
| 2026-06-19 | Payments provider = **Dodo Payments** (Merchant of Record), replacing direct Stripe (§10.1) | MoR remits global tax/VAT (190+ countries), removing tax-registration burden for a solo operator; hosted checkout + Customer Portal keep card data off WireOps; Standard-Webhooks signing reuses existing HMAC verify patterns |
