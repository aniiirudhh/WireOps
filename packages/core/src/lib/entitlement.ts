// Client-side entitlement derive helper (PURE, no throws).
//
// SECURITY: this is a UX gate only. The server endpoint
// (/api/billing/entitlement) is authoritative; this helper just defensively
// shapes its JSON so the UI can show/hide pro affordances. Never trust the
// derived value for real access control — pro content is served server-side
// behind authenticated checks.

export interface ClientEntitlement {
  tier: "free" | "pro";
  status: string;
  entitledUntil: number | null;
}

export const FREE_ENTITLEMENT: ClientEntitlement = {
  tier: "free",
  status: "none",
  entitledUntil: null
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

// The endpoint wraps its payload in the standard envelope { ok, data }, but this
// helper accepts either the envelope or the bare payload so callers can pass the
// raw parsed JSON without unwrapping first.
function unwrap(resp: unknown): Record<string, unknown> | null {
  if (!isRecord(resp)) return null;
  const data = resp["data"];
  if (isRecord(data)) return data;
  return resp;
}

function toFiniteOrNull(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/**
 * Defensively parse the entitlement endpoint JSON into a ClientEntitlement.
 * - malformed / absent input -> FREE
 * - tier !== "pro" -> FREE (status preserved when present)
 * - tier === "pro" but entitledUntil has passed (now >= entitledUntil) -> FREE
 *   (client-side safety so a stale cache cannot over-grant pro)
 * Never throws.
 */
export function deriveEntitlement(resp: unknown, now: number): ClientEntitlement {
  const payload = unwrap(resp);
  if (!payload) return FREE_ENTITLEMENT;

  const tier = payload["tier"];
  const status = typeof payload["status"] === "string" ? (payload["status"] as string) : "none";
  const entitledUntil = toFiniteOrNull(payload["entitledUntil"]);

  if (tier !== "pro") {
    return { tier: "free", status, entitledUntil };
  }

  // Stale-cache guard: a pro tier whose window has elapsed downgrades to free.
  if (entitledUntil !== null && now >= entitledUntil) {
    return { tier: "free", status, entitledUntil };
  }

  return { tier: "pro", status, entitledUntil };
}
