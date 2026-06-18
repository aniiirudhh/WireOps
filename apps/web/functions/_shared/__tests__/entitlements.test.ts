import { describe, expect, it } from "vitest";
import type { DodoWebhookEvent } from "../dodoWebhook";
import {
  GRACE_PERIOD_MS,
  isEntitled,
  mergeEntitlementFromEvent,
  type EntitlementRow,
} from "../entitlements";

// All times are epoch milliseconds. We inject `now` and per-event timestamps so
// the state machine stays pure and deterministic — no Date.now(), no clocks.

const USER = "player@example.com";
const PRODUCT = "wireops_pro";
const SUB_ID = "sub_2KWPBgLlAfxdpx2AI54pPJ85s8N";

// A fixed processing time and a period end one full billing cycle later.
const T0 = 1_700_000_000_000; // processing time for the first event
const PERIOD_END = T0 + 30 * 24 * 60 * 60 * 1000; // ~30 days out

function isoFrom(ms: number): string {
  return new Date(ms).toISOString();
}

// Build a Dodo event with a defensive, real-world `data` shape. `createdAt`
// drives the newest-wins ordering; `nextBilling` becomes current_period_end.
function event(
  type: string,
  opts: {
    createdAt?: number | string;
    nextBilling?: number | string | null;
    subscriptionId?: string | null;
    productId?: string;
  } = {}
): DodoWebhookEvent {
  const data: Record<string, unknown> = {};
  if (opts.createdAt !== undefined) data.created_at = opts.createdAt;
  if (opts.nextBilling !== undefined) data.next_billing_date = opts.nextBilling;
  if (opts.subscriptionId !== undefined) data.subscription_id = opts.subscriptionId;
  data.product_id = opts.productId ?? PRODUCT;
  return { type, data };
}

// Seed an active row at T0 so transition tests have a realistic `prev`.
function seedActive(): EntitlementRow {
  const row = mergeEntitlementFromEvent(
    null,
    event("subscription.active", {
      createdAt: T0,
      nextBilling: PERIOD_END,
      subscriptionId: SUB_ID,
    }),
    T0
  );
  // The seed is well-formed by construction; assert non-null for the type system.
  expect(row).not.toBeNull();
  return { ...(row as EntitlementRow), user_id: USER };
}

describe("mergeEntitlementFromEvent — creation from null prev", () => {
  it("creates an active row from subscription.active", () => {
    const row = mergeEntitlementFromEvent(
      null,
      event("subscription.active", {
        createdAt: T0,
        nextBilling: PERIOD_END,
        subscriptionId: SUB_ID,
      }),
      T0
    );
    expect(row).not.toBeNull();
    const r = row as EntitlementRow;
    expect(r.status).toBe("active");
    expect(r.product).toBe(PRODUCT);
    expect(r.tier).toBe("pro");
    expect(r.source).toBe("dodo");
    expect(r.subscription_id).toBe(SUB_ID);
    expect(r.current_period_end).toBe(PERIOD_END);
    expect(r.grace_until).toBeNull();
    expect(r.created_at).toBe(T0);
    expect(r.updated_at).toBe(T0);
  });

  it("returns null for an unknown event type when prev is null (no row created)", () => {
    const row = mergeEntitlementFromEvent(
      null,
      event("subscription.something_new", { createdAt: T0 }),
      T0
    );
    expect(row).toBeNull();
  });

  it("returns null for a bare payment.* event when prev is null", () => {
    const succeeded = mergeEntitlementFromEvent(
      null,
      event("payment.succeeded", { createdAt: T0 }),
      T0
    );
    const failed = mergeEntitlementFromEvent(
      null,
      event("payment.failed", { createdAt: T0 }),
      T0
    );
    expect(succeeded).toBeNull();
    expect(failed).toBeNull();
  });

  it("creates an expired row from subscription.failed (initial mandate failure)", () => {
    const row = mergeEntitlementFromEvent(
      null,
      event("subscription.failed", { createdAt: T0, subscriptionId: SUB_ID }),
      T0
    );
    expect(row).not.toBeNull();
    expect((row as EntitlementRow).status).toBe("expired");
  });
});

describe("mergeEntitlementFromEvent — transitions", () => {
  it("subscription.renewed → active, refreshes period end, clears grace", () => {
    const prev: EntitlementRow = { ...seedActive(), grace_until: T0 + 1000 };
    const renewAt = T0 + 1000;
    const newPeriodEnd = PERIOD_END + 30 * 24 * 60 * 60 * 1000;
    const row = mergeEntitlementFromEvent(
      prev,
      event("subscription.renewed", {
        createdAt: renewAt,
        nextBilling: newPeriodEnd,
        subscriptionId: SUB_ID,
      }),
      renewAt
    );
    const r = row as EntitlementRow;
    expect(r.status).toBe("active");
    expect(r.current_period_end).toBe(newPeriodEnd);
    expect(r.grace_until).toBeNull();
    expect(r.created_at).toBe(prev.created_at); // creation time preserved
    expect(r.updated_at).toBe(renewAt);
  });

  it("subscription.on_hold → on_hold, sets grace_until = now + 7 days, keeps period end", () => {
    const prev = seedActive();
    const holdAt = T0 + 5000;
    const row = mergeEntitlementFromEvent(
      prev,
      event("subscription.on_hold", { createdAt: holdAt, subscriptionId: SUB_ID }),
      holdAt
    );
    const r = row as EntitlementRow;
    expect(r.status).toBe("on_hold");
    expect(r.grace_until).toBe(holdAt + GRACE_PERIOD_MS);
    expect(r.current_period_end).toBe(prev.current_period_end);
  });

  it("subscription.cancelled → cancelled, keeps period end (entitled until then)", () => {
    const prev = seedActive();
    const cancelAt = T0 + 5000;
    const row = mergeEntitlementFromEvent(
      prev,
      event("subscription.cancelled", { createdAt: cancelAt, subscriptionId: SUB_ID }),
      cancelAt
    );
    const r = row as EntitlementRow;
    expect(r.status).toBe("cancelled");
    expect(r.current_period_end).toBe(prev.current_period_end);
  });

  it("subscription.failed → expired", () => {
    const prev = seedActive();
    const failAt = T0 + 5000;
    const row = mergeEntitlementFromEvent(
      prev,
      event("subscription.failed", { createdAt: failAt, subscriptionId: SUB_ID }),
      failAt
    );
    expect((row as EntitlementRow).status).toBe("expired");
  });

  it("payment.succeeded does NOT change status, refreshes updated_at and a newer period end", () => {
    const prev = seedActive();
    const payAt = T0 + 5000;
    const newPeriodEnd = PERIOD_END + 1_000_000;
    const row = mergeEntitlementFromEvent(
      prev,
      event("payment.succeeded", {
        createdAt: payAt,
        nextBilling: newPeriodEnd,
        subscriptionId: SUB_ID,
      }),
      payAt
    );
    const r = row as EntitlementRow;
    expect(r.status).toBe(prev.status); // unchanged
    expect(r.current_period_end).toBe(newPeriodEnd);
    expect(r.updated_at).toBe(payAt);
  });

  it("payment.failed does NOT change status (subscription.* drives state)", () => {
    const prev = seedActive();
    const payAt = T0 + 5000;
    const row = mergeEntitlementFromEvent(
      prev,
      event("payment.failed", { createdAt: payAt, subscriptionId: SUB_ID }),
      payAt
    );
    expect((row as EntitlementRow).status).toBe("active");
  });

  it("unknown event type with existing prev returns prev unchanged", () => {
    const prev = seedActive();
    const row = mergeEntitlementFromEvent(
      prev,
      event("subscription.mystery", { createdAt: T0 + 5000 }),
      T0 + 5000
    );
    expect(row).toBe(prev); // same reference, untouched
  });

  it("never mutates prev", () => {
    const prev = seedActive();
    const snapshot = { ...prev };
    mergeEntitlementFromEvent(
      prev,
      event("subscription.on_hold", { createdAt: T0 + 5000 }),
      T0 + 5000
    );
    expect(prev).toEqual(snapshot);
  });
});

describe("mergeEntitlementFromEvent — period-end and timestamp parsing", () => {
  it("parses ISO-string next_billing_date into epoch ms", () => {
    const row = mergeEntitlementFromEvent(
      null,
      event("subscription.active", {
        createdAt: isoFrom(T0),
        nextBilling: isoFrom(PERIOD_END),
        subscriptionId: SUB_ID,
      }),
      T0
    );
    const r = row as EntitlementRow;
    expect(r.current_period_end).toBe(PERIOD_END);
    expect(r.updated_at).toBe(T0); // ISO created_at parsed to the same ms
  });

  it("keeps prev's period end when the event carries no next_billing_date", () => {
    const prev = seedActive();
    const row = mergeEntitlementFromEvent(
      prev,
      event("subscription.on_hold", { createdAt: T0 + 5000 }),
      T0 + 5000
    );
    expect((row as EntitlementRow).current_period_end).toBe(prev.current_period_end);
  });

  it("falls back to now when created_at is absent or unparseable", () => {
    const absent = mergeEntitlementFromEvent(
      null,
      { type: "subscription.active", data: { product_id: PRODUCT } },
      T0
    );
    const garbage = mergeEntitlementFromEvent(
      null,
      event("subscription.active", { createdAt: "not-a-date" }),
      T0
    );
    expect((absent as EntitlementRow).updated_at).toBe(T0);
    expect((garbage as EntitlementRow).updated_at).toBe(T0);
  });

  it("tolerates missing subscription_id and product_id (coerces to null/empty defensively)", () => {
    const row = mergeEntitlementFromEvent(
      null,
      { type: "subscription.active", data: {} },
      T0
    );
    const r = row as EntitlementRow;
    expect(r.subscription_id).toBeNull();
    expect(r.status).toBe("active");
  });
});

describe("mergeEntitlementFromEvent — idempotency and out-of-order", () => {
  it("re-applying the same event yields an equivalent row (idempotent)", () => {
    const prev = seedActive();
    const evt = event("subscription.on_hold", { createdAt: T0 + 5000 });
    const once = mergeEntitlementFromEvent(prev, evt, T0 + 5000) as EntitlementRow;
    const twice = mergeEntitlementFromEvent(once, evt, T0 + 5000) as EntitlementRow;
    expect(twice).toEqual(once);
  });

  it("ignores a stale event whose time precedes prev.updated_at (newest wins)", () => {
    // prev was updated at a later time than the stale event claims.
    const prev: EntitlementRow = { ...seedActive(), updated_at: T0 + 10_000 };
    const staleAt = T0 + 1_000;
    const row = mergeEntitlementFromEvent(
      prev,
      event("subscription.cancelled", { createdAt: staleAt, subscriptionId: SUB_ID }),
      staleAt
    );
    expect(row).toBe(prev); // unchanged, returned by reference
  });

  it("applies an event exactly at prev.updated_at (boundary is not stale)", () => {
    const prev: EntitlementRow = { ...seedActive(), updated_at: T0 + 10_000 };
    const row = mergeEntitlementFromEvent(
      prev,
      event("subscription.cancelled", { createdAt: T0 + 10_000, subscriptionId: SUB_ID }),
      T0 + 10_000
    );
    expect((row as EntitlementRow).status).toBe("cancelled");
  });

  it("out-of-order delivery: newest event wins regardless of arrival order", () => {
    const seed = seedActive();
    const cancelAt = T0 + 20_000;
    const holdAt = T0 + 10_000;
    // Cancel arrives first (newest), then the older on_hold arrives late.
    const afterCancel = mergeEntitlementFromEvent(
      seed,
      event("subscription.cancelled", { createdAt: cancelAt, subscriptionId: SUB_ID }),
      cancelAt
    ) as EntitlementRow;
    const afterLateHold = mergeEntitlementFromEvent(
      afterCancel,
      event("subscription.on_hold", { createdAt: holdAt, subscriptionId: SUB_ID }),
      holdAt
    ) as EntitlementRow;
    expect(afterLateHold.status).toBe("cancelled"); // stale hold ignored
  });
});

describe("isEntitled", () => {
  const now = T0 + 1000;

  it("null row is not entitled", () => {
    expect(isEntitled(null, now)).toBe(false);
  });

  it("active is entitled", () => {
    const row: EntitlementRow = { ...seedActive(), status: "active" };
    expect(isEntitled(row, now)).toBe(true);
  });

  it("expired is never entitled", () => {
    const row: EntitlementRow = { ...seedActive(), status: "expired" };
    expect(isEntitled(row, now)).toBe(false);
  });

  it("on_hold: entitled while now < grace_until, not at or after the boundary", () => {
    const grace = now + GRACE_PERIOD_MS;
    const onHold: EntitlementRow = {
      ...seedActive(),
      status: "on_hold",
      grace_until: grace,
    };
    expect(isEntitled(onHold, grace - 1)).toBe(true); // inside window
    expect(isEntitled(onHold, grace)).toBe(false); // boundary: now == grace_until
    expect(isEntitled(onHold, grace + 1)).toBe(false); // after window
  });

  it("on_hold with null grace_until is not entitled", () => {
    const onHold: EntitlementRow = {
      ...seedActive(),
      status: "on_hold",
      grace_until: null,
    };
    expect(isEntitled(onHold, now)).toBe(false);
  });

  it("cancelled: entitled until current_period_end, not at or after it", () => {
    const cancelled: EntitlementRow = {
      ...seedActive(),
      status: "cancelled",
      current_period_end: PERIOD_END,
    };
    expect(isEntitled(cancelled, PERIOD_END - 1)).toBe(true); // before period end
    expect(isEntitled(cancelled, PERIOD_END)).toBe(false); // boundary
    expect(isEntitled(cancelled, PERIOD_END + 1)).toBe(false); // after
  });

  it("cancelled with null current_period_end is not entitled", () => {
    const cancelled: EntitlementRow = {
      ...seedActive(),
      status: "cancelled",
      current_period_end: null,
    };
    expect(isEntitled(cancelled, now)).toBe(false);
  });
});

describe("composed lifecycle sequences (what 4.4/4.5 depend on)", () => {
  it("on_hold then renewed drives grace through the machine and clears it", () => {
    const active = seedActive();
    const holdAt = T0 + 5 * 24 * 60 * 60 * 1000;
    const onHold = mergeEntitlementFromEvent(
      active,
      event("subscription.on_hold", { createdAt: holdAt, subscriptionId: SUB_ID }),
      holdAt
    ) as EntitlementRow;
    expect(onHold.status).toBe("on_hold");
    expect(onHold.grace_until).toBe(holdAt + GRACE_PERIOD_MS);
    // Within grace: still entitled; past grace: not.
    expect(isEntitled(onHold, holdAt + 1)).toBe(true);
    expect(isEntitled(onHold, onHold.grace_until as number)).toBe(false);

    const renewAt = holdAt + 2 * 24 * 60 * 60 * 1000;
    const renewed = mergeEntitlementFromEvent(
      onHold,
      event("subscription.renewed", {
        createdAt: renewAt,
        nextBilling: renewAt + 30 * 24 * 60 * 60 * 1000,
        subscriptionId: SUB_ID,
      }),
      renewAt
    ) as EntitlementRow;
    expect(renewed.status).toBe("active");
    expect(renewed.grace_until).toBeNull();
    expect(isEntitled(renewed, renewAt + 100)).toBe(true);
  });

  it("cancelled row goes un-entitled once current_period_end lapses", () => {
    const active = seedActive();
    const cancelAt = T0 + 10 * 24 * 60 * 60 * 1000;
    const cancelled = mergeEntitlementFromEvent(
      active,
      event("subscription.cancelled", { createdAt: cancelAt, subscriptionId: SUB_ID }),
      cancelAt
    ) as EntitlementRow;
    expect(cancelled.status).toBe("cancelled");
    expect(cancelled.current_period_end).toBe(PERIOD_END);
    // Entitled until period end, then not.
    expect(isEntitled(cancelled, PERIOD_END - 1)).toBe(true);
    expect(isEntitled(cancelled, PERIOD_END)).toBe(false);
    expect(isEntitled(cancelled, PERIOD_END + 1)).toBe(false);
  });
});
