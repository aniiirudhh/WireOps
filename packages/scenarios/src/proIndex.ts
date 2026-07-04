// Locked-card METADATA for pro scenarios — the only pro information allowed in
// the client bundle. No scene, no success criteria, no objectives, no hints, no
// briefing/integration copy: those live exclusively in
// apps/web/functions/content/* and are served by /api/content/[id] behind a
// server-side entitlement check. See docs/design/paid-content-split.md.
//
// Pro ids are NOT registered in the scenario registry at startup; they become
// valid ScenarioIds only after loadProScenario() fetches and merge-registers
// the served definition.

export interface ProScenarioMeta {
  id: string;
  title: string;
  description: string;
  category: string;
  modality: "canvas" | "slider" | "dnd" | "quiz";
  tier: "pro";
}

export const PRO_SCENARIO_INDEX: readonly ProScenarioMeta[] = [
  {
    id: "pro-demo-multi-region-failover",
    title: "Multi-Region Failover",
    description:
      "Design an active-passive multi-region architecture that survives a full regional outage. Pro scenario — definition is served after entitlement verification.",
    category: "cloud",
    modality: "canvas",
    tier: "pro"
  }
];

export function isProScenarioId(id: string): boolean {
  return PRO_SCENARIO_INDEX.some((meta) => meta.id === id);
}
