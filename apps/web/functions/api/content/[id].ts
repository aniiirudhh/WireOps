import { checkActionRateLimit, json, requireSession } from "../../_shared/auth";
import type { BillingEnv } from "../../_shared/billingEnv";
import { readEntitlementRow } from "../../_shared/entitlementDb";
import { isEntitled } from "../../_shared/entitlements";
import {
  decideProContentAccess,
  type EntitlementCheck
} from "../../_shared/proContentGate";
import { isMissingSchemaError } from "../../_shared/progress";
import { getProContentDefinition } from "../../content";

// Task 4.6 — pro scenario definition endpoint (GET, server-authoritative).
//
// SECURITY: this endpoint serves the paid asset itself, so unlike the
// entitlement READ (api/billing/entitlement.ts) it never degrades to a
// permissive answer: no session -> 401, unverifiable entitlement (billing
// schema missing) -> 503, unentitled -> 403, unknown id -> 404. The unknown-id
// check runs AFTER the entitlement gate so the pro catalog cannot be probed.
// Branch policy lives in _shared/proContentGate.ts (pure, unit-tested).

const MAX_ID_LENGTH = 128;

export async function onRequestGet(context: {
  request: Request;
  env: BillingEnv;
  params: { id?: string };
}) {
  const session = await requireSession(context);

  // Rate limit sessioned callers (PRD 4.4: all new endpoints). Unauthenticated
  // requests fall through to the 401 branch without any rate-limit D1 work.
  if (session.ok) {
    const limit = await checkActionRateLimit(
      context.env,
      `pro-content:${session.email}`,
      60,
      10
    );
    if (!limit.ok) {
      return json({ ok: false, message: limit.message }, { status: 429 });
    }
  }

  let entitlement: EntitlementCheck = "not-entitled";
  if (session.ok) {
    try {
      const row = await readEntitlementRow(context.env, session.email);
      entitlement = isEntitled(row, Date.now()) ? "entitled" : "not-entitled";
    } catch (error) {
      if (!isMissingSchemaError(error)) {
        throw error;
      }
      entitlement = "schema-missing";
    }
  }

  const id =
    typeof context.params.id === "string" && context.params.id.length <= MAX_ID_LENGTH
      ? context.params.id
      : "";
  const definition = id ? getProContentDefinition(id) : undefined;

  const decision = decideProContentAccess({
    hasSession: session.ok,
    entitlement,
    knownId: definition !== undefined
  });

  if (decision.kind !== "ok") {
    return json({ ok: false, message: decision.message }, { status: decision.status });
  }
  return json({ ok: true, data: definition });
}
