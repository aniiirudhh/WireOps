import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cloudflareAuthAdapter,
  getAuthAdapter,
  inMemoryAuthAdapter,
  overrideAuthAdapter
} from "../index";

const FALLBACK_KEY = "wireops-fallback-session";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}

describe("auth adapter fallback chain", () => {
  beforeEach(() => {
    overrideAuthAdapter(cloudflareAuthAdapter);
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("uses the cloudflare endpoint when it responds", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => jsonResponse({ ok: true, message: "Code sent." }))
    );

    const result = await cloudflareAuthAdapter.requestLoginCode({
      email: "user@example.com",
      role: "Developer"
    });

    expect(result.ok).toBe(true);
    expect(getAuthAdapter()).toBe(cloudflareAuthAdapter);
    expect(window.localStorage.getItem(FALLBACK_KEY)).toBeNull();
  });

  it("falls back to inMemory adapter on 404 and switches the active adapter", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("not found", { status: 404 })));

    const result = await cloudflareAuthAdapter.requestLoginCode({
      email: "user@example.com",
      role: "Developer"
    });

    expect(result.ok).toBe(true);
    expect(getAuthAdapter()).toBe(inMemoryAuthAdapter);
    expect(window.localStorage.getItem(FALLBACK_KEY)).not.toBeNull();
  });

  it("falls back to inMemory adapter on network failure", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("Failed to fetch");
      })
    );

    const result = await cloudflareAuthAdapter.requestLoginCode({
      email: "user@example.com",
      role: "Reviewer"
    });

    expect(result.ok).toBe(true);
    expect(getAuthAdapter()).toBe(inMemoryAuthAdapter);
  });

  it("does NOT fall back on a server error (500) — surfaces the failure", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => jsonResponse({ ok: false, message: "Email delivery failed." }, 500))
    );

    const result = await cloudflareAuthAdapter.requestLoginCode({
      email: "user@example.com",
      role: "Developer"
    });

    expect(result.ok).toBe(false);
    expect(result.message).toBe("Email delivery failed.");
    expect(getAuthAdapter()).toBe(cloudflareAuthAdapter);
  });

  it("completes the full fallback login round trip", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("not found", { status: 404 })));

    await cloudflareAuthAdapter.requestLoginCode({ email: "user@example.com", role: "Admin" });
    const verify = await getAuthAdapter().verifyLoginCode({ email: "user@example.com", code: "000000" });
    expect(verify.ok).toBe(true);
    expect(verify.data?.role).toBe("Admin");

    const session = await getAuthAdapter().getSession();
    expect(session?.username).toBe("user@example.com");

    await getAuthAdapter().logout();
    expect(await getAuthAdapter().getSession()).toBeNull();
  });

  it("falls back when the SPA catch-all serves 200 HTML for /api routes", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("<!doctype html><html></html>", {
        status: 200,
        headers: { "Content-Type": "text/html" }
      }))
    );

    const result = await cloudflareAuthAdapter.requestLoginCode({
      email: "user@example.com",
      role: "Developer"
    });
    expect(result.ok).toBe(true);
    expect(getAuthAdapter()).toBe(inMemoryAuthAdapter);
  });

  it("getSession falls back on 200 HTML and restores the stored fallback session", async () => {
    window.localStorage.setItem(
      FALLBACK_KEY,
      JSON.stringify({
        email: "html@example.com",
        role: "Developer",
        expires_at: new Date(Date.now() + 60_000).toISOString()
      })
    );
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("<!doctype html>", {
        status: 200,
        headers: { "Content-Type": "text/html" }
      }))
    );

    const session = await cloudflareAuthAdapter.getSession();
    expect(session?.username).toBe("html@example.com");
  });

  it("getSession falls back when the session endpoint is missing", async () => {
    window.localStorage.setItem(
      FALLBACK_KEY,
      JSON.stringify({
        email: "stored@example.com",
        role: "Developer",
        expires_at: new Date(Date.now() + 60_000).toISOString()
      })
    );
    vi.stubGlobal("fetch", vi.fn(async () => new Response("not found", { status: 404 })));

    const session = await cloudflareAuthAdapter.getSession();
    expect(session?.username).toBe("stored@example.com");
    expect(getAuthAdapter()).toBe(inMemoryAuthAdapter);
  });
});

describe("inMemory fallback session hygiene", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("rejects an expired stored session", async () => {
    window.localStorage.setItem(
      FALLBACK_KEY,
      JSON.stringify({
        email: "old@example.com",
        role: "Developer",
        expires_at: new Date(Date.now() - 1000).toISOString()
      })
    );

    expect(await inMemoryAuthAdapter.getSession()).toBeNull();
    expect(window.localStorage.getItem(FALLBACK_KEY)).toBeNull();
  });

  it("clears tampered/corrupt stored sessions", async () => {
    window.localStorage.setItem(FALLBACK_KEY, "{not json");
    expect(await inMemoryAuthAdapter.getSession()).toBeNull();
    expect(window.localStorage.getItem(FALLBACK_KEY)).toBeNull();

    window.localStorage.setItem(FALLBACK_KEY, JSON.stringify({ email: "x@y.z" }));
    expect(await inMemoryAuthAdapter.getSession()).toBeNull();
    expect(window.localStorage.getItem(FALLBACK_KEY)).toBeNull();
  });

  it("verifyLoginCode fails when the email does not match the stored session", async () => {
    await inMemoryAuthAdapter.requestLoginCode({ email: "a@example.com", role: "Developer" });
    const result = await inMemoryAuthAdapter.verifyLoginCode({ email: "b@example.com", code: "123456" });
    expect(result.ok).toBe(false);
  });
});
