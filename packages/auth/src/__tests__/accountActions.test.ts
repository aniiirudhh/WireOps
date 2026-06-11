import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cloudflareAuthAdapter, inMemoryAuthAdapter, overrideAuthAdapter } from "../index";

const FALLBACK_KEY = "wireops-fallback-session";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}

describe("cloudflareAuthAdapter account actions", () => {
  beforeEach(() => {
    overrideAuthAdapter(cloudflareAuthAdapter);
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("listSessions returns server sessions when the endpoint responds", async () => {
    const sessions = [
      {
        id: "abc123def456",
        current: true,
        createdAt: "2026-06-11T00:00:00.000Z",
        lastSeenAt: "2026-06-11T01:00:00.000Z",
        userAgent: "TestBrowser",
        expiresAt: "2026-06-18T00:00:00.000Z"
      }
    ];
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ ok: true, data: { sessions } })));

    const result = await cloudflareAuthAdapter.listSessions();
    expect(result.available).toBe(true);
    expect(result.sessions).toHaveLength(1);
    expect(result.sessions[0]?.current).toBe(true);
  });

  it("listSessions degrades to unavailable on 404 without throwing", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("not found", { status: 404 })));
    const result = await cloudflareAuthAdapter.listSessions();
    expect(result).toEqual({ available: false, sessions: [] });
  });

  it("listSessions degrades on network failure without throwing", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("Failed to fetch");
      })
    );
    const result = await cloudflareAuthAdapter.listSessions();
    expect(result).toEqual({ available: false, sessions: [] });
  });

  it("revokeAllSessions posts includeCurrent and returns ok", async () => {
    const fetchMock = vi.fn(async () => jsonResponse({ ok: true, data: { includeCurrent: true } }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await cloudflareAuthAdapter.revokeAllSessions({ includeCurrent: true });
    expect(result.ok).toBe(true);
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(JSON.parse(String(init.body))).toEqual({ includeCurrent: true });
  });

  it("revokeAllSessions surfaces server errors without throwing", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ ok: false, message: "Nope." }, 500)));
    const result = await cloudflareAuthAdapter.revokeAllSessions();
    expect(result.ok).toBe(false);
    expect(result.message).toBe("Nope.");
  });

  it("exportData returns the dump payload", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => jsonResponse({ ok: true, data: { user: { email: "a@b.c" }, xpEvents: [] } }))
    );
    const data = (await cloudflareAuthAdapter.exportData()) as { user?: { email?: string } } | null;
    expect(data?.user?.email).toBe("a@b.c");
  });

  it("exportData returns null when the endpoint is unavailable", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("not found", { status: 404 })));
    expect(await cloudflareAuthAdapter.exportData()).toBeNull();
  });

  it("deleteAccount clears the fallback session on success", async () => {
    window.localStorage.setItem(
      FALLBACK_KEY,
      JSON.stringify({
        email: "user@example.com",
        role: "Developer",
        expires_at: new Date(Date.now() + 60_000).toISOString()
      })
    );
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ ok: true, data: { deleted: true } })));

    const result = await cloudflareAuthAdapter.deleteAccount({ confirm: "DELETE" });
    expect(result.ok).toBe(true);
    expect(window.localStorage.getItem(FALLBACK_KEY)).toBeNull();
  });

  it("deleteAccount surfaces a 400 rejection message", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => jsonResponse({ ok: false, message: 'Type "DELETE" to confirm account deletion.' }, 400))
    );
    const result = await cloudflareAuthAdapter.deleteAccount({ confirm: "nope" });
    expect(result.ok).toBe(false);
    expect(result.message).toContain("DELETE");
  });

  it("deleteAccount degrades to the local adapter when endpoints are missing", async () => {
    window.localStorage.setItem(
      FALLBACK_KEY,
      JSON.stringify({
        email: "user@example.com",
        role: "Developer",
        expires_at: new Date(Date.now() + 60_000).toISOString()
      })
    );
    vi.stubGlobal("fetch", vi.fn(async () => new Response("not found", { status: 404 })));

    const result = await cloudflareAuthAdapter.deleteAccount({ confirm: "DELETE" });
    expect(result.ok).toBe(true);
    expect(window.localStorage.getItem(FALLBACK_KEY)).toBeNull();
  });
});

describe("inMemoryAuthAdapter account actions", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("listSessions reports unavailable offline", async () => {
    expect(await inMemoryAuthAdapter.listSessions()).toEqual({ available: false, sessions: [] });
  });

  it("revokeAllSessions only clears the local session with includeCurrent", async () => {
    await inMemoryAuthAdapter.requestLoginCode({ email: "a@b.c", role: "Developer" });
    expect(window.localStorage.getItem(FALLBACK_KEY)).not.toBeNull();

    await inMemoryAuthAdapter.revokeAllSessions();
    expect(window.localStorage.getItem(FALLBACK_KEY)).not.toBeNull();

    await inMemoryAuthAdapter.revokeAllSessions({ includeCurrent: true });
    expect(window.localStorage.getItem(FALLBACK_KEY)).toBeNull();
  });

  it("exportData is unavailable offline", async () => {
    expect(await inMemoryAuthAdapter.exportData()).toBeNull();
  });

  it("deleteAccount requires the DELETE confirmation and clears the session", async () => {
    await inMemoryAuthAdapter.requestLoginCode({ email: "a@b.c", role: "Developer" });

    const rejected = await inMemoryAuthAdapter.deleteAccount({ confirm: "delete" });
    expect(rejected.ok).toBe(false);
    expect(window.localStorage.getItem(FALLBACK_KEY)).not.toBeNull();

    const accepted = await inMemoryAuthAdapter.deleteAccount({ confirm: "DELETE" });
    expect(accepted.ok).toBe(true);
    expect(window.localStorage.getItem(FALLBACK_KEY)).toBeNull();
  });
});
