import type { InfraNodeType } from "../types/simulation";

type BlockedPair = [InfraNodeType, InfraNodeType];

const BLOCKED_PAIRS: BlockedPair[] = [
  ["lambda", "rds"]
];

const BLOCKED_REASON: Partial<Record<string, string>> = {
  "lambda:rds": "Lambda cannot connect directly to RDS without a NAT Gateway or VPC configuration."
};

export function validateConnection(
  srcType: InfraNodeType | undefined,
  tgtType: InfraNodeType | undefined
): { allowed: boolean; reason?: string } {
  if (!srcType || !tgtType) return { allowed: true };

  const found = BLOCKED_PAIRS.find(([s, t]) => s === srcType && t === tgtType);
  if (found) {
    return {
      allowed: false,
      reason: BLOCKED_REASON[`${srcType}:${tgtType}`] ?? `${srcType} cannot connect directly to ${tgtType}.`
    };
  }

  return { allowed: true };
}
