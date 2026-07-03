import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { useEntitlementStore } from "../useEntitlementStore";
import { FREE_ENTITLEMENT } from "../../lib/entitlement";

function resetStore() {
  useEntitlementStore.setState({
    entitlement: FREE_ENTITLEMENT,
    loading: false,
    loaded: false
  });
}

beforeEach(() => {
  resetStore();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useEntitlementStore.refresh", () => {
  it("sets pro when the endpoint returns a valid pro entitlement", async () => {
    const future = Date.now() + 60_000;
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({ ok: true, data: { tier: "pro", status: "active", entitledUntil: future } })
      }))
    );

    await useEntitlementStore.getState().refresh();

    const state = useEntitlementStore.getState();
    expect(state.entitlement.tier).toBe("pro");
    expect(state.loaded).toBe(true);
    expect(state.loading).toBe(false);
  });

  it("degrades to free when fetch rejects (offline / guest)", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("network down");
      })
    );

    await useEntitlementStore.getState().refresh();

    const state = useEntitlementStore.getState();
    expect(state.entitlement).toEqual(FREE_ENTITLEMENT);
    expect(state.loaded).toBe(true);
    expect(state.loading).toBe(false);
  });

  it("degrades to free on a non-OK response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: false, json: async () => ({}) }))
    );

    await useEntitlementStore.getState().refresh();

    expect(useEntitlementStore.getState().entitlement).toEqual(FREE_ENTITLEMENT);
  });
});
