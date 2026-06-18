// Pure entitlement state machine for WireOps monetization (Task 4.2). Given the
// previous persisted row (or null) and a verified Dodo webhook event, it derives
// the NEXT row. It is:
//   - PURE: no network, no D1, no env reads, no Date.now(). Processing time is
//     injected as `now` (epoch ms); event ordering uses a defensively-parsed
//     event timestamp.
//   - IMMUTABLE: `prev` is never mutated; a fresh row object is always returned.
//   - NEWEST-WINS / IDEMPOTENT: a stale event (older than prev.updated_at) is
//     ignored, and re-applying the same event yields an equivalent row.
//
// Consumed by Task 4.4 (webhook handler upserts the returned row) and Task 4.5
// (isEntitled gates paid content). Only the state machine lives here.

import type { DodoWebhookEvent } from "./dodoWebhook";

// The provider exposes no native grace primitive, so on `subscription.on_hold`
// WireOps grants a fixed 7-day grace window during which access persists. See
// docs/plans/phase-4-monetization.md (provider facts: on_hold -> grace policy).
export const GRACE_PERIOD_MS = 7 * 24 * 60 * 60 * 1000;

// "pro" is the only paid tier today; every paid row defaults to it.
const DEFAULT_TIER = "pro";
const SOURCE = "dodo";

export type EntitlementStatus = "active" | "on_hold" | "cancelled" | "expired";

export interface EntitlementRow {
  user_id: string; // user email
  product: string; // product id
  tier: string; // e.g. "pro"
  status: EntitlementStatus;
  subscription_id: string | null;
  current_period_end: number | null; // epoch ms
  grace_until: number | null; // epoch ms
  source: string; // "dodo"
  created_at: number; // epoch ms
  updated_at: number; // epoch ms
}

// Defensive epoch-ms parser. Accepts a number (epoch ms) or an ISO-8601 string.
// Anything missing or unparseable resolves to null so callers can fall back.
function parseEpochMs(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed.length === 0) return null;
    // Numeric strings are treated as epoch ms; otherwise try ISO date parsing.
    const asNumber = Number(trimmed);
    if (Number.isFinite(asNumber) && /^-?\d+$/.test(trimmed)) {
      return asNumber;
    }
    const parsed = Date.parse(trimmed);
    return Number.isNaN(parsed) ? null : parsed;
  }
  return null;
}

function asStringOrNull(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

// Map a known event type to the status it drives. payment.* events are
// informational here (status unchanged), so they are intentionally absent.
const STATUS_BY_EVENT: Readonly<Record<string, EntitlementStatus>> = {
  "subscription.active": "active",
  "subscription.renewed": "active",
  "subscription.on_hold": "on_hold",
  "subscription.cancelled": "cancelled",
  "subscription.failed": "expired",
};

const PAYMENT_EVENTS: ReadonlySet<string> = new Set([
  "payment.succeeded",
  "payment.failed",
]);

/**
 * Derive the next entitlement row from a webhook event.
 *
 * Returns `EntitlementRow | null`. It returns null only when `prev` is null and
 * the event is not one that should create a row (unknown type, or a bare
 * payment.* with no existing subscription context). For unknown event types
 * when `prev` exists, it returns `prev` unchanged (by reference). Task 4.4
 * upserts only when a non-null row is returned.
 */
export function mergeEntitlementFromEvent(
  prev: EntitlementRow | null,
  event: DodoWebhookEvent,
  now: number
): EntitlementRow | null {
  const data = event.data ?? {};
  const eventTimeMs = parseEpochMs(data.created_at) ?? now;

  // Newest-wins: a strictly older event than what we last applied is stale.
  if (prev && eventTimeMs < prev.updated_at) {
    return prev;
  }

  const isPayment = PAYMENT_EVENTS.has(event.type);
  const nextStatus = STATUS_BY_EVENT[event.type];

  // Nothing actionable: unknown types and bare payment.* events. With no prev,
  // there is no row to create; with a prev, leave it untouched. Payment events
  // with a prev still fall through below to refresh updated_at / period end.
  if (nextStatus === undefined && !isPayment) {
    return prev;
  }
  if (isPayment && !prev) {
    return null;
  }

  // Field extraction — all defensive, tolerant of missing keys.
  const subscriptionId =
    "subscription_id" in data ? asStringOrNull(data.subscription_id) : prev?.subscription_id ?? null;
  const product = asStringOrNull(data.product_id) ?? prev?.product ?? "";
  const parsedPeriodEnd = parseEpochMs(data.next_billing_date);
  const currentPeriodEnd =
    parsedPeriodEnd ?? prev?.current_period_end ?? null;

  // Status: subscription.* events set it; payment.* keep prev's status.
  const status: EntitlementStatus = nextStatus ?? (prev?.status as EntitlementStatus);

  // grace_until: on_hold opens a window from `now`; active/renewed clears it;
  // other transitions keep prev's value (or null when creating).
  let graceUntil: number | null;
  if (event.type === "subscription.on_hold") {
    graceUntil = now + GRACE_PERIOD_MS;
  } else if (status === "active") {
    graceUntil = null;
  } else {
    graceUntil = prev?.grace_until ?? null;
  }

  return {
    // On creation this is "" — event.data has no reliable email. The caller (4.4
    // webhook handler) MUST set the real user_id from verified customer context
    // before upserting this row.
    user_id: prev?.user_id ?? "",
    product,
    tier: prev?.tier ?? DEFAULT_TIER,
    status,
    subscription_id: subscriptionId,
    current_period_end: currentPeriodEnd,
    grace_until: graceUntil,
    source: SOURCE,
    created_at: prev?.created_at ?? now,
    updated_at: eventTimeMs,
  };
}

/**
 * Whether a row grants paid access at time `now` (epoch ms). Pure boundary
 * logic: grace and period-end windows are half-open — access ends exactly AT
 * the boundary (now == limit is NOT entitled).
 */
export function isEntitled(row: EntitlementRow | null, now: number): boolean {
  if (!row) return false;
  switch (row.status) {
    case "active":
      return true;
    case "on_hold":
      return row.grace_until != null && now < row.grace_until;
    case "cancelled":
      return row.current_period_end != null && now < row.current_period_end;
    case "expired":
      return false;
    default:
      return false;
  }
}
