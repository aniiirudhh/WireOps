# WireOps — UI Flow Spec (for UI design)

Client-side gamified learning app. Cloud/DevOps/Docker/K8s/AI-ML simulations. Dark-first, glassy, cinematic. React + react-router + Zustand + Dexie. No backend (local fallback always works).

## Route Map

| Route | Page | Auth | Purpose |
|-------|------|------|---------|
| `/` | LandingPage | public | Marketing hero, "Get Started" CTA |
| `/scenarios` | ScenarioPickerPage | required | Browse/filter scenarios by category |
| `/canvas/:id` | CanvasView | required | Canvas modality (drag/connect infra nodes) |
| `/challenge/slider/:id` | SliderView | required | Slider modality |
| `/challenge/dnd/:id` | DnDView | required | Drag-and-drop classify modality |
| `/challenge/quiz/:id` | QuizView | required | Quiz modality |
| `/admin/analytics` | AdminAnalyticsPage | Admin role | Usage analytics |
| `*` | redirect | — | Fallback to `/` |

Persistent chrome on all routes: **AppHeader** (theme toggle, share, login/logout, XP+level when in canvas, admin link if Admin), **MobileBanner**, **NoticeToast** (transient 2.6s messages).

## Primary User Flow

```
Landing (/)
  │  click "Get Started"
  ▼
AuthChoiceModal  ──(enter username, continue)──►  initialize session (Dexie)
  │                                                 load or create user
  ▼
Scenario Picker (/scenarios)
  │  category filter chips · scenario cards w/ modality badge
  │  click a scenario card
  ▼
Modality routed by ScenarioCard.modality:
  ├─ canvas → /canvas/:id      (InteractiveCanvas)
  ├─ slider → /challenge/slider/:id
  ├─ dnd    → /challenge/dnd/:id
  └─ quiz   → /challenge/quiz/:id
  │
  ▼
CHALLENGE SCREEN (shared structure, per modality body)
  ├─ ChallengePageHeader / AppHeader (XP bar + level + back-to-scenarios)
  ├─ BriefingPanel   — objectives, context (the "what to do")
  ├─ [modality body] — canvas / sliders / dnd / quiz
  ├─ live StatusPanel — metrics update live (NO XP yet)
  ├─ ScenarioValidationPanel — "Validate" button (manual gate)
  │      │ click Validate
  │      ▼
  │   validateScenario() → branches on modality
  │      ├─ invalid → feedback list, no XP, stay
  │      └─ valid + commit:true → award XP, mark complete
  │              ▼
  │           DebriefPanel — results, objectives met, XP gained
  └─ back → /scenarios
```

## Critical UX Rules (non-negotiable, must reflect in design)

- **Manual validation gate.** Live metrics update on every change, but XP + completion ONLY on explicit "Validate" click. No auto-XP, no auto-complete on load or passive change.
- **No completion toast near header theme toggle.** Keep success feedback in DebriefPanel / body, not top-right.
- **Player panel = progress-bar mode** (top-left): XP line + animated bar + level badges + loaded-scenarios list.
- **Canvas nodes show element name ONLY** — no "Node" prefix.
- **Dark-first** glassy atmospheric theme; light toggle allowed.

## Screen Inventory (design these)

1. **Landing** — LandingHero, MarketingStrip, Get Started CTA
2. **Auth modal** — AuthChoiceModal (username entry, local-first, optional sync)
3. **Scenario Picker** — category filter + scenario cards (modality badge, completion state, difficulty)
4. **Canvas challenge** — React Flow board (nodes w/ stat chips, health dot, animated role-based edges), BriefingPanel, StatusPanel, ScenarioValidationPanel, SaveCanvasPanel, ScenarioHub
5. **Slider challenge** — labeled sliders + live metric readout + Validate
6. **DnD challenge** — draggable items → drop zones/buckets + Validate
7. **Quiz challenge** — question/options + Validate
8. **Debrief** — DebriefPanel (objectives met, XP, retry/next)
9. **Admin analytics** — AdminGuard-wrapped dashboard (Admin only)

## Gamification surfaces

- HeaderXPBar / XPBadgePanel — XP + level, animated bar
- Level badges (resolveLevelByXp)
- Loaded-scenarios list in player panel
- Per-scenario completion state on picker cards

## Modality body details

| Modality | Discriminator | Component | Body |
|----------|--------------|-----------|------|
| canvas | `"nodes" in scene` | InteractiveCanvas | drag nodes, connect edges, configure |
| slider | `"sliders" in scene` | SliderChallenge | adjust sliders to hit targets |
| dnd | `"dndItems" in scene` | DnDChallenge | classify items into categories |
| quiz | `"questions" in scene` | QuizChallenge | answer questions |

All share: Briefing → interact → Validate → Debrief.
