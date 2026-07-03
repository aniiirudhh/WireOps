// Pure, D1-free helpers for the Dodo billing webhook handler (Task 4.4). Keeping
// the branch-deciding logic here makes the handler in api/billing/webhook.ts
// thin and lets vitest exercise the tricky bits (customer-email resolution,
// dedupe decision, upsert param mapping) without a Workers runtime.
//
// PURE: no network, no D1, no env reads, no Date.now(). All time is injected.

import type { DodoWebhookEvent } from "./dodoWebhook";
import type { EntitlementRow } from "./entitlements";

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function nonEmptyString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : null;
}

// Resolve the customer email from the loosely-typed `event.data`. Dodo payloads
// carry the customer either as a nested object (`data.customer.email`) or as a
// flat field (`data.customer_email` / `data.email`). Returns the lower-cased
// email or null when none is present. Email is the users PK, so normalization
// must match auth's normalizeEmail (trim + lowercase).
export function resolveCustomerEmail(event: DodoWebhookEvent): string | null {
  const data = event.data ?? {};

  const customer = (data as Record<string, unknown>).customer;
  if (isPlainObject(customer)) {
    const nested = nonEmptyString(customer.email);
    if (nested) return nested.toLowerCase();
  }
  // Some payment.* payloads inline the email directly on data.
  const flat =
    nonEmptyString((data as Record<string, unknown>).customer_email) ??
    nonEmptyString((data as Record<string, unknown>).email);
  return flat ? flat.toLowerCase() : null;
}

// Resolve the provider product id used as the `product` half of the
// entitlements composite PK. Null when absent — the handler must no-op rather
// than upsert a row keyed on an empty-string product.
export function resolveProductId(event: DodoWebhookEvent): string | null {
  const data = event.data ?? {};
  return nonEmptyString((data as Record<string, unknown>).product_id);
}

// Resolve the subscription id recorded alongside the dedupe row (nullable).
export function resolveSubscriptionId(event: DodoWebhookEvent): string | null {
  const data = event.data ?? {};
  return nonEmptyString((data as Record<string, unknown>).subscription_id);
}

// A D1 `run()` meta surfaces affected rows as `meta.changes` (and some shims as
// a top-level `changes`). With `INSERT OR IGNORE`, 0 changes means the
// webhook_id row already existed -> the event was already processed.
export function changesFromRunResult(result: unknown): number {
  if (!isPlainObject(result)) return 0;
  const meta = result.meta;
  if (isPlainObject(meta) && typeof meta.changes === "number") {
    return meta.changes;
  }
  if (typeof result.changes === "number") {
    return result.changes;
  }
  return 0;
}

// Decide, from the dedupe-insert's affected-row count, whether this is a fresh
// event to apply or a replay to acknowledge without re-applying. >=1 changed
// row means the INSERT OR IGNORE inserted -> first time we have seen it.
export function isFreshWebhook(changes: number): boolean {
  return changes >= 1;
}

// Positional bind params for the entitlements upsert, in the exact order the
// INSERT column list expects. Centralized so the SQL and the params cannot
// drift apart. `user_id` MUST already be set to the resolved email by the
// caller (the state machine leaves it "").
export function toEntitlementUpsertParams(
  row: EntitlementRow
): readonly [
  string,
  string,
  string,
  EntitlementRow["status"],
  string | null,
  number | null,
  number | null,
  string,
  number,
  number
] {
  return [
    row.user_id,
    row.product,
    row.tier,
    row.status,
    row.subscription_id,
    row.current_period_end,
    row.grace_until,
    row.source,
    row.created_at,
    row.updated_at,
  ];
}
