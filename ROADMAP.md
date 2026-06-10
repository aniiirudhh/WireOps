# WireOps Growth Roadmap

## Phase 1 — Viral Minimum (COMPLETED)
- Activated scene sharing: `encodeScene()` → `/canvas/shared?scene=<base64>` URL
- Shareable completion card modal with LinkedIn + X share buttons
- Mobile "best on desktop" banner
- Estimated time chips on scenario picker cards

---

## Phase 2 — Retention + Community (~20-25 hrs)

Goal: Turn first-time visitors into returning users.

### 4. Enable D1 Sync in Production (ops)
- D1 sync adapter lands in Phase 2.2 (Cloudflare D1 is the only backend)
- Not yet built — `SyncAdapter` boundary exists in `packages/core`; D1 implementation is the Phase 2.2 deliverable
- Unlocks: persistent accounts, cross-device XP, public leaderboard, profile URLs

### 5. Public Leaderboard (~4-5 hrs)
- Route: `/leaderboard`
- Top engineers by XP this week / all-time
- Per-scenario leaderboard: "Top 10 fastest validations for kubernetes-horizontal-scaling"
- No auth required to view; auth required to appear on it
- Data source: D1 `xp_events` table (once the Phase 2.2 D1 sync adapter lands)
- Add route to `AppRouter.tsx`, new `LeaderboardPage.tsx`

### 6. Public Profile Page (~3-4 hrs)
- Route: `/u/:username`
- Shows: level badge, total XP, completed scenarios with dates
- Linkable from LinkedIn/resume
- Data already in Dexie — needs a public read route via Pages Functions + D1
- New `ProfilePage.tsx` + route in `AppRouter.tsx`

### 7. Email Capture / Account Prompt (~1-2 hrs)
- Trigger: after `CompletionCardModal` closes (first scenario completion)
- If user is a guest (no account session): show nudge to create account
- "Save your progress across devices" — opens `AuthChoiceModal`
- Prevents losing users who complete a scenario but don't sign up

---

## Phase 3 — Growth Infrastructure (2-3 months out)

Goal: Organic discovery + team/revenue surface. Only build after Phase 1+2 are solid.

### 8. SEO Landing Pages
- Routes: `/learn/aws-architecture`, `/learn/kubernetes`, `/learn/devops-interview-prep`
- Target keywords: "AWS architecture simulator", "kubernetes learning tool", "DevOps interview practice"
- Each page describes the category + links to relevant scenarios
- Static-renderable via Cloudflare Pages

### 9. Discord Community
- "Join engineers practicing cloud architecture" — link prominently in app footer + completion card
- Scenario discussions, tips, user-submitted challenge ideas
- Zero cost, creates retention and word-of-mouth loop

### 10. B2B / Teams Landing Page
- Route: `/teams` or `/for-bootcamps`
- "Train your team on real cloud scenarios" — contact form or Calendly link
- No product changes needed; landing page + outreach only
- Natural upsell once individual user base is established

---

## Critical Files (for Phase 2 implementation)

```
packages/auth/                          # auth boundary; SyncAdapter interface lives in core
packages/core/src/lib/syncAdapter.ts    # getActiveSyncAdapter(), noopSyncAdapter
apps/web/src/AppRouter.tsx              # add /leaderboard, /u/:username routes
apps/web/src/pages/                     # add LeaderboardPage.tsx, ProfilePage.tsx
apps/web/src/components/AuthChoiceModal.tsx  # reuse for email capture nudge
```
