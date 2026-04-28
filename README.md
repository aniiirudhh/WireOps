# WireOps

Production-ready pnpm workspace + Turborepo monorepo for reusable, interactive, gamified DevOps/cloud simulation scenes, now extended with AI/ML lifecycle training from dataset intake to deployment and monitoring.

## Stack

- pnpm workspaces + Turborepo 2.x
- React 19 + TypeScript (strict)
- Vite 6
- Tailwind CSS v4 + shadcn/ui
- `@xyflow/react`, `zustand`, `dexie`, `xstate`, `recharts`, `framer-motion`, `lucide-react`, `zod`
- 100% client-side, no backend

## MVP AI/ML Learning Features

- `DatasetFetcher` node for data-ingestion setup and validation-rule tuning
- `ModelTrainer` node for epoch, batch-size, image-size, and live training progress simulation
- `Evaluator` node with live `recharts` metrics for accuracy, F1, and confusion-matrix style breakdowns
- `MLOpsDeployer` node for rollout and replica controls
- `Monitor` node for drift simulation, monitor-feedback capture, and auto-retrain XP bonuses
- Guided scenarios:
  - `Sentiment Analysis Data Pipeline`
  - `Image Classification End-to-End Training`
  - `Deploy & Scale ML Model`

## Monorepo Layout

```text
wireops/
  apps/
    web/          # MAIN user-facing site (deploy this)
    storybook/    # Dev tool (optional deploy)
  packages/
    core/         # Publishable reusable library (components/hooks/stores)
    auth/         # Future-ready auth boundary
    scenarios/    # Plug-and-play scenarios and categories
  scripts/        # Seed/validate/deploy helpers
```

## Project Memory

Core product and design constraints live in `PROJECT_CONTEXT.md`.

Use it as the working memory for:

- theme and vibe guardrails
- architecture decisions that should remain stable
- future roadmap and scaling direction
- do-not-break expectations before major refactors

## Prerequisites

- Node.js 20+
- pnpm 9+

## Quick Start

```bash
pnpm install
pnpm dev
```

This starts the workspace with Turbo and runs:
- `apps/web` on port `5173`
- `apps/storybook` on port `6006`

Inside the web app:
- load a scenario from `ScenarioHub`
- double-click any node to configure it
- watch scenario validation update live
- use the monitor feedback modal to simulate production feedback and retraining rewards

Storybook is a developer tool for component development and is not the main deployable site.

## Workspace Scripts

- `pnpm dev` - run all dev servers via Turborepo
- `pnpm build` - build all packages/apps
- `pnpm typecheck` - strict TS checks across workspaces
- `pnpm lint` - lint all workspaces
- `pnpm clean` - clear build and cache artifacts
- `pnpm seed:scenarios` - seed-ready stub for future scenario ingestion
- `pnpm validate:scenarios` - validate scenario file structure and duplicate IDs
- `pnpm deploy:web` - wrapper around the main web deployment flow

## Scenarios Package

Scenario content is intentionally extracted from the app into `packages/scenarios`.

Scaling rule:

- add or edit scenario files in `packages/scenarios/src/categories`
- export through `packages/scenarios/src/categories/index.ts`
- let `apps/web` consume categories dynamically

This keeps category growth and future 100+ scenario expansion out of app-local code.

## Troubleshooting

### only-allow pnpm preinstall error

Use pnpm directly:

```bash
pnpm install
```

### store-dir / lockfile issues

If dependencies appear corrupt:

```bash
pnpm store prune
pnpm install --force
```

### Turbo cache weirdness

```bash
pnpm clean
pnpm install
```

### Port collisions for web/storybook

Set custom ports in the app-level scripts, then run:

```bash
pnpm dev
```

### Missing `recharts` or package-resolution errors after upgrades

If workspace packages add new shared UI/chart dependencies, refresh the installation:

```bash
pnpm install
pnpm typecheck
```

## Cloudflare Pages Deploy (Free)

This repo is designed for static client-side deployment to Cloudflare Pages.
The primary deployment target is `apps/web` (the user-facing landing page + learning app).

### One-time setup

1. Create a Cloudflare account (free).
2. Login to Wrangler:

```bash
pnpm cf:login
```

### One-command deploy

```bash
pnpm deploy:demo
```

### `wrangler.toml`

Root config is included at [`wrangler.toml`](./wrangler.toml) with:
- `name = "wireops-demo"`
- `pages_build_output_dir = "apps/web/dist"`

### Optional: deploy Storybook

If you want to publish Storybook separately:

```bash
pnpm deploy:storybook
```

### Fresh machine validation

```bash
pnpm install
pnpm dev
```

If ports are occupied, override app dev ports in each app package script.

## License

MIT
