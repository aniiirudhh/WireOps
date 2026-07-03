import { json, requireSession, type Env } from "../../_shared/auth";
import { isEntitled, type EntitlementRow } from "../../_shared/entitlements";
import { isMissingSchemaError } from "../../_shared/progress";

// Task 4.5 — entitlement READ endpoint (GET, server-authoritative).
//
// SECURITY: this endpoint is the source of truth for whether a user is "pro".
// The client store that consumes it is a UX gate ONLY — real enforcement (serving
// pro scenario definitions, issuing certificates) lives behind authenticated
// server checks, never the client's cached tier.
//
// This endpoint is safe to call ALWAYS:
//   - no session at all (guest / unauthenticated / offline) -> 200 free payload
//   - authenticated user -> read entitlements row and compute server-side
//   - remote schema missing (migration 0005 not applied) -> 200 free payload
//     (we DELIBERATELY degrade to FREE rather than 503: a missing billing table
//      must never block the UI; the app stays fully usable on the free tier).
//
// We never 401 here. A guest simply has no entitlement; the client always wants
// a tier answer.

interface EntitlementResponse {
  tier: "free" | "pro";
  status: string;
  entitledUntil: number | null;
}

const FREE_PAYLOAD: EntitlementResponse = { tier: "free", status: "none", entitledUntil: null };

interface BillingEnv extends Env {
  DODO_PRO_PRODUCT_ID?: string;
}

async function readEntitlement(env: BillingEnv, email: string): Promise<EntitlementRow | null> {
  const product = env.DODO_PRO_PRODUCT_ID;
  // Prefer the configured pro product; otherwise match the most recently updated
  // row for the user so a single-product deployment still resolves correctly.
  const row = product
    ? await env.DB.prepare(
        `SELECT user_id, product, tier, status, subscription_id, current_period_end,
                grace_until, source, created_at, updated_at
         FROM entitlements WHERE user_id = ?1 AND product = ?2`
      )
        .bind(email, product)
        .first<EntitlementRow>()
    : await env.DB.prepare(
        `SELECT user_id, product, tier, status, subscription_id, current_period_end,
                grace_until, source, created_at, updated_at
         FROM entitlements WHERE user_id = ?1 ORDER BY updated_at DESC LIMIT 1`
      )
        .bind(email)
        .first<EntitlementRow>();
  return row ?? null;
}

export async function onRequestGet(context: { request: Request; env: BillingEnv }) {
  // No session -> the user is a guest. Return free (200), never 401: the client
  // always wants a tier answer and the app must work unauthenticated.
  const session = await requireSession(context);
  if (!session.ok) {
    return json({ ok: true, data: FREE_PAYLOAD });
  }

  try {
    const row = await readEntitlement(context.env, session.email);
    const entitled = isEntitled(row, Date.now());
    // Status-aware horizon: during an on_hold grace window current_period_end is
    // typically already in the past, so reporting it would make the client's
    // stale-cache guard (deriveEntitlement) downgrade a still-entitled user.
    const entitledUntil =
      row?.status === "on_hold"
        ? row.grace_until
        : row?.current_period_end ?? row?.grace_until ?? null;
    const payload: EntitlementResponse = {
      tier: entitled ? "pro" : "free",
      status: row?.status ?? "none",
      entitledUntil
    };
    return json({ ok: true, data: payload });
  } catch (error) {
    if (isMissingSchemaError(error)) {
      // Migration 0005 not applied — degrade to FREE (200) so a missing remote
      // billing schema can never block the UI. The app stays usable; the user is
      // simply treated as free until the schema lands.
      return json({ ok: true, data: FREE_PAYLOAD });
    }
    throw error;
  }
}
