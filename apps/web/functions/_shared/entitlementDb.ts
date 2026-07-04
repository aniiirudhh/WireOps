import type { BillingEnv } from "./billingEnv";
import type { EntitlementRow } from "./entitlements";

// Single D1 read for a user's entitlement row, shared by the entitlement READ
// endpoint (api/billing/entitlement.ts) and the pro-content endpoint
// (api/content/[id].ts) so the query cannot drift between the two surfaces.
//
// Prefers the configured pro product; otherwise matches the most recently
// updated row for the user so a single-product deployment still resolves
// correctly. Throws D1 errors as-is — callers decide how to degrade on
// isMissingSchemaError (entitlement read: free-200; content: 503).
export async function readEntitlementRow(
  env: BillingEnv,
  email: string
): Promise<EntitlementRow | null> {
  const product = env.DODO_PRO_PRODUCT_ID;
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
