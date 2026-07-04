// Pure access decision for the pro-content endpoint (api/content/[id].ts).
// No network, no D1, no env reads — vitest exercises the branch logic without
// a Workers runtime.
//
// Policy (differs from api/billing/entitlement.ts because this endpoint serves
// the paid asset itself, not a tier answer):
//   - no session        -> 401 (nothing safe to serve to a guest)
//   - schema missing    -> 503 (cannot verify entitlement; serving would leak)
//   - not entitled      -> 403
//   - unknown id        -> 404 (checked AFTER the entitlement gate so callers
//                          cannot probe the pro catalog without paying)
//   - entitled + known  -> 200

export type EntitlementCheck = "entitled" | "not-entitled" | "schema-missing";

export interface ProContentGateInput {
  hasSession: boolean;
  entitlement: EntitlementCheck;
  knownId: boolean;
}

export type ProContentDecision =
  | { kind: "unauthorized"; status: 401; message: string }
  | { kind: "unavailable"; status: 503; message: string }
  | { kind: "forbidden"; status: 403; message: string }
  | { kind: "not_found"; status: 404; message: string }
  | { kind: "ok"; status: 200 };

export function decideProContentAccess(input: ProContentGateInput): ProContentDecision {
  if (!input.hasSession) {
    return { kind: "unauthorized", status: 401, message: "Authentication required." };
  }
  if (input.entitlement === "schema-missing") {
    return { kind: "unavailable", status: 503, message: "Pro content is unavailable." };
  }
  if (input.entitlement !== "entitled") {
    return { kind: "forbidden", status: 403, message: "A Pro subscription is required." };
  }
  if (!input.knownId) {
    return { kind: "not_found", status: 404, message: "Unknown scenario." };
  }
  return { kind: "ok", status: 200 };
}
