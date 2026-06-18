import { describe, expect, it, vi } from "vitest";
import { createCheckoutSession, dodoBaseUrl, type DodoEnv } from "../dodoClient";

const env = (overrides: Partial<DodoEnv> = {}): DodoEnv => ({
  DODO_PAYMENTS_API_KEY: "test-key-123",
  ...overrides
});

const params = {
  productId: "prod_pro",
  email: "user@example.com",
  name: "User Example",
  returnUrl: "https://app.example.com/journey?upgraded=1"
};

// Build a minimal Response-like mock for the injected fetch.
const jsonResponse = (status: number, body: unknown): Response =>
  ({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body
  }) as unknown as Response;

describe("dodoBaseUrl", () => {
  it("defaults to the test base url", () => {
    expect(dodoBaseUrl(env())).toBe("https://test.dodopayments.com");
    expect(dodoBaseUrl(env({ DODO_ENV: "test_mode" }))).toBe("https://test.dodopayments.com");
    expect(dodoBaseUrl(env({ DODO_ENV: undefined }))).toBe("https://test.dodopayments.com");
  });

  it("uses the live base url only for live_mode", () => {
    expect(dodoBaseUrl(env({ DODO_ENV: "live_mode" }))).toBe("https://live.dodopayments.com");
  });
});

describe("createCheckoutSession", () => {
  it("returns checkoutUrl on a 2xx JSON with checkout_url", async () => {
    const fetchImpl = vi.fn(async () =>
      jsonResponse(200, { checkout_url: "https://test.dodopayments.com/c/abc" })
    );
    const result = await createCheckoutSession({ env: env(), params, fetchImpl });
    expect(result).toEqual({ ok: true, checkoutUrl: "https://test.dodopayments.com/c/abc" });
  });

  it("posts to {base}/checkouts with the expected body", async () => {
    const fetchImpl = vi.fn(async () => jsonResponse(200, { checkout_url: "https://x/c/1" }));
    await createCheckoutSession({ env: env({ DODO_ENV: "live_mode" }), params, fetchImpl });

    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("https://live.dodopayments.com/checkouts");
    expect(init?.method).toBe("POST");
    const body = JSON.parse(init?.body as string);
    expect(body).toEqual({
      product_cart: [{ product_id: "prod_pro", quantity: 1 }],
      customer: { email: "user@example.com", name: "User Example" },
      return_url: "https://app.example.com/journey?upgraded=1"
    });
  });

  it("carries the bearer API key in the Authorization header", async () => {
    const fetchImpl = vi.fn(async () => jsonResponse(200, { checkout_url: "https://x/c/1" }));
    await createCheckoutSession({ env: env({ DODO_PAYMENTS_API_KEY: "secret-abc" }), params, fetchImpl });

    const init = fetchImpl.mock.calls[0][1];
    const headers = init?.headers as Record<string, string>;
    expect(headers.Authorization).toBe("Bearer secret-abc");
    expect(headers["Content-Type"]).toBe("application/json");
  });

  it("falls back to email when name is missing", async () => {
    const fetchImpl = vi.fn(async () => jsonResponse(200, { checkout_url: "https://x/c/1" }));
    await createCheckoutSession({
      env: env(),
      params: { ...params, name: null },
      fetchImpl
    });
    const body = JSON.parse(fetchImpl.mock.calls[0][1]?.body as string);
    expect(body.customer.name).toBe("user@example.com");
  });

  it("returns ok:false with status and reason on a non-2xx", async () => {
    const fetchImpl = vi.fn(async () => jsonResponse(401, { error: "unauthorized" }));
    const result = await createCheckoutSession({ env: env(), params, fetchImpl });
    expect(result).toEqual({ ok: false, status: 401, reason: "checkout_failed" });
  });

  it("returns ok:false when a 2xx body has no checkout_url", async () => {
    const fetchImpl = vi.fn(async () => jsonResponse(200, { id: "chk_1" }));
    const result = await createCheckoutSession({ env: env(), params, fetchImpl });
    expect(result).toEqual({ ok: false, status: 200, reason: "missing_checkout_url" });
  });

  it("returns ok:false when the 2xx body is not valid JSON", async () => {
    const fetchImpl = vi.fn(async () =>
      ({
        ok: true,
        status: 200,
        json: async () => {
          throw new Error("not json");
        }
      }) as unknown as Response
    );
    const result = await createCheckoutSession({ env: env(), params, fetchImpl });
    expect(result).toEqual({ ok: false, status: 200, reason: "invalid_response" });
  });

  it("never throws on a network error — returns ok:false", async () => {
    const fetchImpl = vi.fn(async () => {
      throw new Error("ECONNREFUSED");
    });
    const result = await createCheckoutSession({ env: env(), params, fetchImpl });
    expect(result).toEqual({ ok: false, status: 0, reason: "network_error" });
  });
});
