import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const registerAdditionalScenarios = vi.fn();

vi.mock("@wireops/core", () => ({
  registerAdditionalScenarios: (...args: unknown[]) => registerAdditionalScenarios(...args)
}));

import { getLoadedProScenario, loadProScenario } from "../proContent";

const PRO_ID = "pro-demo-multi-region-failover";

function validPayload(id: string = PRO_ID) {
  return {
    ok: true,
    data: {
      id,
      title: "Multi-Region Failover",
      description: "Test definition",
      xpReward: 300,
      tier: "pro",
      category: "cloud",
      modality: "canvas",
      objectives: [{ id: "obj-a", label: "Wire it" }],
      hints: [{ id: "hint-a", text: "A hint" }],
      scene: { nodes: [], edges: [] },
      successCriteria: { minimumUptime: 97 },
      objectiveRules: {
        "obj-a": [
          { metric: "uptime", op: "gte", value: 97 },
          { metric: "hasMonitor", op: "eq", value: true }
        ]
      }
    }
  };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}

describe("loadProScenario", () => {
  beforeEach(() => {
    registerAdditionalScenarios.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("fetches, registers, caches, and returns true on success", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(validPayload()));
    vi.stubGlobal("fetch", fetchMock);

    await expect(loadProScenario(PRO_ID)).resolves.toBe(true);

    expect(fetchMock).toHaveBeenCalledWith(
      `/api/content/${PRO_ID}`,
      expect.objectContaining({ credentials: "include" })
    );
    expect(registerAdditionalScenarios).toHaveBeenCalledTimes(1);
    const [cards] = registerAdditionalScenarios.mock.calls[0] as [
      Array<Record<string, unknown>>
    ];
    expect(cards).toHaveLength(1);
    const card = cards[0]!;
    expect(card.id).toBe(PRO_ID);
    expect(card.successCriteria).toEqual({ minimumUptime: 97 });
    expect(getLoadedProScenario(PRO_ID)?.title).toBe("Multi-Region Failover");
  });

  it("builds a working rule resolver from served objectiveRules", async () => {
    // Cache from the previous test may satisfy the fast path; use a fresh id.
    const id = "pro-resolver-check";
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(jsonResponse(validPayload(id)))
    );

    await expect(loadProScenario(id)).resolves.toBe(true);
    const [cards] = registerAdditionalScenarios.mock.calls[0] as [
      Array<{ objectiveResolver: (ctx: unknown) => Record<string, boolean> }>
    ];
    const resolver = cards[0]!.objectiveResolver;

    expect(resolver({ uptime: 98, hasMonitor: true })).toEqual({ "obj-a": true });
    expect(resolver({ uptime: 98, hasMonitor: false })).toEqual({ "obj-a": false });
    expect(resolver({ uptime: 90, hasMonitor: true })).toEqual({ "obj-a": false });
  });

  it.each([401, 403, 404, 503])(
    "returns false without registering on HTTP %i",
    async (status) => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(jsonResponse({ ok: false, message: "nope" }, status))
      );

      await expect(loadProScenario(`pro-status-${status}`)).resolves.toBe(false);
      expect(registerAdditionalScenarios).not.toHaveBeenCalled();
      expect(getLoadedProScenario(`pro-status-${status}`)).toBeUndefined();
    }
  );

  it("returns false on network failure without throwing", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("network down")));

    await expect(loadProScenario("pro-offline")).resolves.toBe(false);
    expect(registerAdditionalScenarios).not.toHaveBeenCalled();
  });

  it("returns false on a malformed payload (missing scene)", async () => {
    const payload = validPayload("pro-malformed");
    delete (payload.data as Record<string, unknown>).scene;
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(payload)));

    await expect(loadProScenario("pro-malformed")).resolves.toBe(false);
    expect(registerAdditionalScenarios).not.toHaveBeenCalled();
  });

  it("returns false when the served id does not match the requested id", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(jsonResponse(validPayload("some-other-id")))
    );

    await expect(loadProScenario("pro-id-mismatch")).resolves.toBe(false);
    expect(registerAdditionalScenarios).not.toHaveBeenCalled();
  });

  it("serves repeat loads from the cache without refetching", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(validPayload("pro-cached")));
    vi.stubGlobal("fetch", fetchMock);

    await expect(loadProScenario("pro-cached")).resolves.toBe(true);
    await expect(loadProScenario("pro-cached")).resolves.toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
