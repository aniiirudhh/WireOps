# WireOps Growth Roadmap

## Phase 1 — Viral Minimum (COMPLETED)
- Activated scene sharing: `encodeScene()` → `/canvas/shared?scene=<base64>` URL
- Shareable completion card modal with LinkedIn + X share buttons
- Mobile "best on desktop" banner
- Estimated time chips on scenario picker cards

---

## Phase 2 — Retention + Community (~20-25 hrs)

Goal: Turn first-time visitors into returning users.

### 4. Enable Supabase in Production (ops, ~1 hr)
- Set up a production Supabase project
- Add env vars to Cloudflare Pages: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
- Already fully wired in `packages/auth` — just needs env vars to activate
- Unlocks: persistent accounts, cross-device XP, public leaderboard, profile URLs

### 5. Public Leaderboard (~4-5 hrs)
- Route: `/leaderboard`
- Top engineers by XP this week / all-time
- Per-scenario leaderboard: "Top 10 fastest validations for kubernetes-horizontal-scaling"
- No auth required to view; auth required to appear on it
- Data source: Supabase `xp_events` table (already synced by `pushXPEvent`)
- Add route to `AppRouter.tsx`, new `LeaderboardPage.tsx`

### 6. Public Profile Page (~3-4 hrs)
- Route: `/u/:username`
- Shows: level badge, total XP, completed scenarios with dates
- Linkable from LinkedIn/resume
- Data already in Dexie/Supabase — needs a public read route in Supabase (RLS policy)
- New `ProfilePage.tsx` + route in `AppRouter.tsx`

### 7. Email Capture / Account Prompt (~1-2 hrs)
- Trigger: after `CompletionCardModal` closes (first scenario completion)
- If user is a guest (no Supabase session): show nudge to create account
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
packages/auth/                          # Supabase adapter, SyncAdapter interface
packages/core/src/lib/syncAdapter.ts    # getActiveSyncAdapter(), noopSyncAdapter
apps/web/src/AppRouter.tsx              # add /leaderboard, /u/:username routes
apps/web/src/pages/                     # add LeaderboardPage.tsx, ProfilePage.tsx
apps/web/src/components/AuthChoiceModal.tsx  # reuse for email capture nudge
```
