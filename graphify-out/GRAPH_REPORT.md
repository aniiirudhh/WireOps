# Graph Report - /Users/anirudhbohra/Documents/Codex/WireOps  (2026-04-28)

## Corpus Check
- 197 files · ~413,140 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 5437 nodes · 17456 edges · 34 communities detected
- Extraction: 82% EXTRACTED · 18% INFERRED · 0% AMBIGUOUS · INFERRED: 3214 edges (avg confidence: 0.8)
- Token cost: 8,200 input · 3,100 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Storybook Canvas Stories Bundle|Storybook Canvas Stories Bundle]]
- [[_COMMUNITY_Storybook Globals Runtime|Storybook Globals Runtime]]
- [[_COMMUNITY_Storybook Docs Renderer Bundle|Storybook Docs Renderer Bundle]]
- [[_COMMUNITY_Storybook Manager Bundle A|Storybook Manager Bundle A]]
- [[_COMMUNITY_Storybook Manager Bundle B|Storybook Manager Bundle B]]
- [[_COMMUNITY_Core App Logic & XP System|Core App Logic & XP System]]
- [[_COMMUNITY_React Lifecycle Internals|React Lifecycle Internals]]
- [[_COMMUNITY_Color & Preview Utilities|Color & Preview Utilities]]
- [[_COMMUNITY_Event & Runtime Handlers|Event & Runtime Handlers]]
- [[_COMMUNITY_Parser Char Code Utilities|Parser Char Code Utilities]]
- [[_COMMUNITY_Auth Modal & Parsing|Auth Modal & Parsing]]
- [[_COMMUNITY_Content Blueprint & Learning Design|Content Blueprint & Learning Design]]
- [[_COMMUNITY_Storybook Preview Manager|Storybook Preview Manager]]
- [[_COMMUNITY_Context & Area Rendering|Context & Area Rendering]]
- [[_COMMUNITY_Text & Whitespace Utilities|Text & Whitespace Utilities]]
- [[_COMMUNITY_Deploy CLI Tools|Deploy CLI Tools]]
- [[_COMMUNITY_Learning Modality Views|Learning Modality Views]]
- [[_COMMUNITY_Scene Signals & Node Cards|Scene Signals & Node Cards]]
- [[_COMMUNITY_Auth & Session Management|Auth & Session Management]]
- [[_COMMUNITY_Serialization Utilities|Serialization Utilities]]
- [[_COMMUNITY_ML Config Panel & Charts|ML Config Panel & Charts]]
- [[_COMMUNITY_Error Boundary|Error Boundary]]
- [[_COMMUNITY_Scenario Navigation|Scenario Navigation]]
- [[_COMMUNITY_Phase 2 Roadmap (Leaderboard)|Phase 2 Roadmap (Leaderboard)]]
- [[_COMMUNITY_Dexie Local Database|Dexie Local Database]]
- [[_COMMUNITY_Index Bundle Utilities|Index Bundle Utilities]]
- [[_COMMUNITY_Utility Module 67|Utility Module 67]]
- [[_COMMUNITY_Utility Module 163|Utility Module 163]]
- [[_COMMUNITY_Utility Module 164|Utility Module 164]]
- [[_COMMUNITY_Utility Module 165|Utility Module 165]]
- [[_COMMUNITY_Utility Module 166|Utility Module 166]]
- [[_COMMUNITY_Utility Module 167|Utility Module 167]]
- [[_COMMUNITY_Utility Module 168|Utility Module 168]]
- [[_COMMUNITY_Utility Module 169|Utility Module 169]]

## God Nodes (most connected - your core abstractions)
1. `call()` - 333 edges
2. `map()` - 230 edges
3. `defineProperty()` - 164 edges
4. `a()` - 144 edges
5. `getOwnPropertyDescriptor()` - 115 edges
6. `concat()` - 114 edges
7. `test()` - 105 edges
8. `e()` - 104 edges
9. `r()` - 104 edges
10. `mle()` - 100 edges

## Surprising Connections (you probably didn't know these)
- `getStoredFallbackSession()` --calls--> `parse()`  [INFERRED]
  packages/auth/src/index.ts → apps/storybook/storybook-static/assets/DocsRenderer-CFRXHY34-VPm2Ws5f.js
- `createSessionId()` --calls--> `toString()`  [INFERRED]
  packages/auth/src/index.ts → apps/storybook/storybook-static/assets/DocsRenderer-CFRXHY34-VPm2Ws5f.js
- `fetchSessionPayload()` --calls--> `eq()`  [INFERRED]
  packages/auth/src/index.ts → apps/storybook/storybook-static/assets/InteractiveCanvas.stories-i2HyJpOw.js
- `Canvas Modality (spatial/architectural reasoning)` --semantically_similar_to--> `Feature: Slider, DnD, Quiz Challenge Modalities`  [INFERRED] [semantically similar]
  wireops-content-blueprint.md → DEVLOG.md
- `Ui()` --calls--> `red()`  [INFERRED]
  apps/storybook/storybook-static/sb-manager/globals-runtime.js → dev.py

## Hyperedges (group relationships)
- **Merrill 5-Principle Scenario Lifecycle: Briefing -> Activation -> Demonstration -> Application -> Integration** — blueprint_merrill_problem, blueprint_merrill_activation, blueprint_merrill_demonstration, blueprint_merrill_application, blueprint_merrill_integration [EXTRACTED 1.00]
- **XP Award Pipeline: ValidateScenario (commit:true) -> isValid -> addXP via useProgressStore -> Dexie + optional Supabase sync** — skel_validate_scenario, skel_xp_system, skel_use_progress_store, skel_dexie_db, skel_supabase_sync_adapter [EXTRACTED 0.95]
- **Modality Decision Pipeline: Canvas / Slider / DnD / Quiz views routed by ScenarioCard.modality via useScenarioNavigation** — blueprint_canvas_modality, blueprint_slider_modality, blueprint_dnd_modality, blueprint_quiz_modality, skel_use_scenario_store [INFERRED 0.85]

## Communities

### Community 0 - "Storybook Canvas Stories Bundle"
Cohesion: 0.01
Nodes (910): am(), Bd(), call(), cH(), each(), node(), "node_modules/has-symbols/shams.js"(), setProperty() (+902 more)

### Community 1 - "Storybook Globals Runtime"
Cohesion: 0.01
Nodes (904): bH(), componentWillUnmount(), E3(), en(), Gg(), ha(), k$(), Lg() (+896 more)

### Community 2 - "Storybook Docs Renderer Bundle"
Cohesion: 0.01
Nodes (802): $$(), _2(), $3(), $6(), a(), A1(), a2(), a5() (+794 more)

### Community 3 - "Storybook Manager Bundle A"
Cohesion: 0.01
Nodes (346): DE(), hH(), Hm(), j2(), _l(), Ng(), o2(), Oa() (+338 more)

### Community 4 - "Storybook Manager Bundle B"
Cohesion: 0.01
Nodes (357): b(), Hd(), i2(), io(), k2(), lm(), match(), Wg() (+349 more)

### Community 5 - "Core App Logic & XP System"
Cohesion: 0.01
Nodes (323): buildCumulativeData(), allKnownAttributesOfElement(), attrMap(), deprecated(), FH(), fs(), handleAddMode(), handleAddValueCancel() (+315 more)

### Community 6 - "React Lifecycle Internals"
Cohesion: 0.01
Nodes (51): cV(), reset(), id(), a4(), ar(), b4, bg(), Bx() (+43 more)

### Community 7 - "Color & Preview Utilities"
Cohesion: 0.02
Nodes (164): b(), C(), L(), "../../node_modules/color-convert/conversions.js"(), "../../node_modules/color-convert/index.js"(), "../../node_modules/color-convert/route.js"(), oe(), V() (+156 more)

### Community 8 - "Event & Runtime Handlers"
Cohesion: 0.03
Nodes (115): Bo(), J(), nH(), qm(), Zy(), _t(), F2(), Y() (+107 more)

### Community 9 - "Parser Char Code Utilities"
Cohesion: 0.07
Nodes (101): $_(), _4(), _addToParent(), advance(), _advanceIf(), _attemptCharCode(), _attemptCharCodeCaseInsensitive(), _attemptCharCodeUntilFn() (+93 more)

### Community 10 - "Auth Modal & Parsing"
Cohesion: 0.07
Nodes (95): advance(), _advanceIf(), _attemptCharCode(), _attemptCharCodeCaseInsensitive(), _attemptCharCodeUntilFn(), _attemptStr(), _attemptStrCaseInsensitive(), _attemptUntilChar() (+87 more)

### Community 11 - "Content Blueprint & Learning Design"
Cohesion: 0.04
Nodes (61): BriefingPanel Component, Canvas Modality (spatial/architectural reasoning), Chi 2009: Active-Constructive-Interactive Framework, DebriefPanel Component, DnD Modality (classification/judgment reasoning), Docker/K8s Domain Plan (8 scenarios), Freeman et al. 2014: Active Learning (PNAS), K8s Resource Limits Scenario Example (Slider) (+53 more)

### Community 12 - "Storybook Preview Manager"
Cohesion: 0.08
Nodes (49): Al(), j3(), rl(), getPrototypeOf(), s(), $(), A(), At() (+41 more)

### Community 13 - "Context & Area Rendering"
Cohesion: 0.06
Nodes (35): contextualMessage(), getContext(), Dt(), fp(), iq, OF(), A(), at() (+27 more)

### Community 14 - "Text & Whitespace Utilities"
Cohesion: 0.08
Nodes (44): hasLeadingWhitespace(), hasNonWhitespaceCharacter(), hasTrailingWhitespace(), hasWhitespaceCharacter(), isWhitespaceOnly(), be(), bt(), ct() (+36 more)

### Community 15 - "Deploy CLI Tools"
Cohesion: 0.33
Nodes (17): bold(), check_cf_auth(), cmd_build(), cmd_clean(), cmd_deploy(), cmd_dev(), cmd_status(), cmd_typecheck() (+9 more)

### Community 16 - "Learning Modality Views"
Cohesion: 0.16
Nodes (7): DnDView(), getDifficulty(), getDifficulty(), QuizView(), getDifficulty(), SliderView(), isScenarioId()

### Community 17 - "Scene Signals & Node Cards"
Cohesion: 0.14
Nodes (3): getSceneSignals(), resolvePrimaryMetric(), deriveCapacityMetrics()

### Community 18 - "Auth & Session Management"
Cohesion: 0.15
Nodes (4): createSessionId(), deactivateSession(), fetchSessionPayload(), getStoredFallbackSession()

### Community 20 - "Serialization Utilities"
Cohesion: 0.33
Nodes (5): A(), D(), f(), serialize(), write()

### Community 21 - "ML Config Panel & Charts"
Cohesion: 0.47
Nodes (3): buildConfusionSeries(), buildTrainingSeries(), coerceNumber()

### Community 24 - "Error Boundary"
Cohesion: 0.4
Nodes (1): ErrorBoundary

### Community 26 - "Scenario Navigation"
Cohesion: 0.5
Nodes (2): useScenarioNavigation(), ScenarioPickerPage()

### Community 27 - "Phase 2 Roadmap (Leaderboard)"
Cohesion: 0.83
Nodes (4): Public Leaderboard (LeaderboardPage.tsx), Roadmap Phase 2: Retention + Community, Public Profile Page (/u/:username), Supabase Production Activation

### Community 31 - "Dexie Local Database"
Cohesion: 0.67
Nodes (1): DevSimDexie

### Community 32 - "Index Bundle Utilities"
Cohesion: 1.0
Nodes (2): E(), l()

### Community 67 - "Utility Module 67"
Cohesion: 1.0
Nodes (2): Roadmap Phase 3: Growth Infrastructure, SEO Landing Pages (/learn/...)

### Community 163 - "Utility Module 163"
Cohesion: 1.0
Nodes (1): XPBadgePanel Component

### Community 164 - "Utility Module 164"
Cohesion: 1.0
Nodes (1): ScenarioValidationPanel Component

### Community 165 - "Utility Module 165"
Cohesion: 1.0
Nodes (1): CI/CD Domain Plan (8 scenarios)

### Community 166 - "Utility Module 166"
Cohesion: 1.0
Nodes (1): Security Domain Plan (8 scenarios)

### Community 167 - "Utility Module 167"
Cohesion: 1.0
Nodes (1): Feature: Rebranding devsim to WireOps

### Community 168 - "Utility Module 168"
Cohesion: 1.0
Nodes (1): Feature: Turborepo Monorepo Setup

### Community 169 - "Utility Module 169"
Cohesion: 1.0
Nodes (1): Roadmap Phase 1: Viral Minimum (COMPLETED)

## Knowledge Gaps
- **24 isolated node(s):** `apps/storybook (Dev Tool)`, `Turborepo Monorepo Setup`, `MarketingStrip Component`, `AuthChoiceModal Component`, `ScenarioPicker Component` (+19 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **Thin community `Error Boundary`** (5 nodes): `ErrorBoundary.tsx`, `ErrorBoundary`, `.componentDidCatch()`, `.getDerivedStateFromError()`, `.render()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Scenario Navigation`** (4 nodes): `useScenarioNavigation.ts`, `ScenarioPickerPage.tsx`, `useScenarioNavigation()`, `ScenarioPickerPage()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Dexie Local Database`** (3 nodes): `DevSimDexie`, `.constructor()`, `db.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Index Bundle Utilities`** (3 nodes): `index-p9nUs5PA.js`, `E()`, `l()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Utility Module 67`** (2 nodes): `Roadmap Phase 3: Growth Infrastructure`, `SEO Landing Pages (/learn/...)`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Utility Module 163`** (1 nodes): `XPBadgePanel Component`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Utility Module 164`** (1 nodes): `ScenarioValidationPanel Component`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Utility Module 165`** (1 nodes): `CI/CD Domain Plan (8 scenarios)`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Utility Module 166`** (1 nodes): `Security Domain Plan (8 scenarios)`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Utility Module 167`** (1 nodes): `Feature: Rebranding devsim to WireOps`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Utility Module 168`** (1 nodes): `Feature: Turborepo Monorepo Setup`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Utility Module 169`** (1 nodes): `Roadmap Phase 1: Viral Minimum (COMPLETED)`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `call()` connect `Storybook Canvas Stories Bundle` to `Storybook Globals Runtime`, `Storybook Docs Renderer Bundle`, `Storybook Manager Bundle A`, `Storybook Manager Bundle B`, `Core App Logic & XP System`, `React Lifecycle Internals`, `Color & Preview Utilities`, `Event & Runtime Handlers`, `Storybook Preview Manager`, `Text & Whitespace Utilities`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Why does `test()` connect `Storybook Docs Renderer Bundle` to `Storybook Canvas Stories Bundle`, `Storybook Globals Runtime`, `Storybook Manager Bundle A`, `Storybook Manager Bundle B`, `Core App Logic & XP System`, `Color & Preview Utilities`, `Event & Runtime Handlers`, `Text & Whitespace Utilities`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Why does `map()` connect `Core App Logic & XP System` to `Storybook Canvas Stories Bundle`, `Storybook Docs Renderer Bundle`, `Storybook Manager Bundle A`, `Storybook Manager Bundle B`, `React Lifecycle Internals`, `Color & Preview Utilities`, `Event & Runtime Handlers`, `Auth Modal & Parsing`, `Text & Whitespace Utilities`, `Scene Signals & Node Cards`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Are the 272 inferred relationships involving `call()` (e.g. with `o()` and `t()`) actually correct?**
  _`call()` has 272 INFERRED edges - model-reasoned connections that need verification._
- **Are the 179 inferred relationships involving `map()` (e.g. with `sanitizeScenePayload()` and `normalizeObjectives()`) actually correct?**
  _`map()` has 179 INFERRED edges - model-reasoned connections that need verification._
- **Are the 30 inferred relationships involving `defineProperty()` (e.g. with `a()` and `"../../node_modules/color-convert/conversions.js"()`) actually correct?**
  _`defineProperty()` has 30 INFERRED edges - model-reasoned connections that need verification._
- **Are the 116 inferred relationships involving `a()` (e.g. with `$2()` and `Dz()`) actually correct?**
  _`a()` has 116 INFERRED edges - model-reasoned connections that need verification._