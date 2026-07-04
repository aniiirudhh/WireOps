import type { ProScenarioContent } from "./types";
import { proDemoMultiRegionFailover } from "./pro-demo-multi-region-failover";

// Server-side registry of pro scenario definitions, keyed lookups only. This
// module exports no onRequest* handlers, so Pages creates no route for it; it
// is bundled into the worker solely via the /api/content/[id] import.

const PRO_CONTENT: readonly ProScenarioContent[] = [proDemoMultiRegionFailover];

export function getProContentDefinition(id: string): ProScenarioContent | undefined {
  return PRO_CONTENT.find((definition) => definition.id === id);
}

export function listProContentIds(): string[] {
  return PRO_CONTENT.map((definition) => definition.id);
}
