import { afterEach, describe, expect, it, vi } from "vitest";
import { buildDodoPortalUrl, requestCheckout } from "../billing";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}

describe("requestCheckout", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns redirect with the checkout URL on success", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({ ok: true, data: { checkout_url: "https://checkout.dodopayments.com/s/abc" } })
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(requestCheckout()).resolves.toEqual({
      status: "redirect",
      checkoutUrl: "https://checkout.dodopayments.com/s/abc"
    });
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/billing/checkout",
      expect.objectContaining({ method: "POST", credentials: "include" })
    );
  });

  it("maps 401 to unauthenticated", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ ok: false }, 401)));
    await expect(requestCheckout()).resolves.toEqual({ status: "unauthenticated" });
  });

  it("maps 503 degrade to unavailable", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse({ ok: false, success: false, message: "billing backend not provisioned" }, 503)
      )
    );
    await expect(requestCheckout()).resolves.toEqual({ status: "unavailable" });
  });

  it("maps other non-OK statuses to error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ ok: false }, 500)));
    await expect(requestCheckout()).resolves.toEqual({ status: "error" });
  });

  it("rejects a payload without a usable https checkout_url", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(jsonResponse({ ok: true, data: { checkout_url: "javascript:alert(1)" } }))
    );
    await expect(requestCheckout()).resolves.toEqual({ status: "error" });
  });

  it("rejects a payload with missing data", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ ok: true })));
    await expect(requestCheckout()).resolves.toEqual({ status: "error" });
  });

  it("maps network failures to error instead of throwing", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("network down")));
    await expect(requestCheckout()).resolves.toEqual({ status: "error" });
  });
});

describe("buildDodoPortalUrl", () => {
  it("returns null when the business id is not provisioned", () => {
    expect(buildDodoPortalUrl(true, "")).toBeNull();
    expect(buildDodoPortalUrl(false, "   ")).toBeNull();
  });

  it("uses the live portal in production", () => {
    expect(buildDodoPortalUrl(true, "biz_123")).toBe(
      "https://customer.dodopayments.com/login/biz_123"
    );
  });

  it("uses the test portal outside production", () => {
    expect(buildDodoPortalUrl(false, "biz_123")).toBe(
      "https://test.customer.dodopayments.com/login/biz_123"
    );
  });

  it("URL-encodes the business id", () => {
    expect(buildDodoPortalUrl(true, "biz/../etc")).toBe(
      "https://customer.dodopayments.com/login/biz%2F..%2Fetc"
    );
  });
});
