import { describe, expect, it } from "vitest";
import { buildCertId, buildCertRow, verifyCertSignature } from "../cert";

const SECRET = "test-cert-secret-0123456789abcdef";

const base = {
  secret: SECRET,
  userId: "learner@example.com",
  trackId: "cloud-foundations",
  issuedAt: "2026-06-19T00:00:00.000Z"
} as const;

describe("buildCertId", () => {
  it("is deterministic — same inputs produce the same id", async () => {
    const a = await buildCertId(base);
    const b = await buildCertId(base);
    expect(a).toBe(b);
  });

  it("prefixes the id with cert_ and a hex digest", async () => {
    const id = await buildCertId(base);
    expect(id.startsWith("cert_")).toBe(true);
    // HMAC-SHA256 hex digest is 64 chars after the prefix.
    expect(id.slice("cert_".length)).toMatch(/^[0-9a-f]{64}$/);
  });

  it("changes when userId changes", async () => {
    const id = await buildCertId(base);
    const other = await buildCertId({ ...base, userId: "someone-else@example.com" });
    expect(other).not.toBe(id);
  });

  it("changes when trackId changes", async () => {
    const id = await buildCertId(base);
    const other = await buildCertId({ ...base, trackId: "kubernetes-foundations" });
    expect(other).not.toBe(id);
  });

  it("changes when issuedAt changes", async () => {
    const id = await buildCertId(base);
    const other = await buildCertId({ ...base, issuedAt: "2026-06-20T00:00:00.000Z" });
    expect(other).not.toBe(id);
  });

  it("changes when the secret changes", async () => {
    const id = await buildCertId(base);
    const other = await buildCertId({ ...base, secret: "a-different-secret" });
    expect(other).not.toBe(id);
  });
});

describe("verifyCertSignature", () => {
  it("returns true for an id produced from matching fields", async () => {
    const id = await buildCertId(base);
    expect(await verifyCertSignature({ ...base, id })).toBe(true);
  });

  it("returns false for a tampered id", async () => {
    const id = await buildCertId(base);
    const tampered = id.slice(0, -1) + (id.endsWith("0") ? "1" : "0");
    expect(await verifyCertSignature({ ...base, id: tampered })).toBe(false);
  });

  it("returns false when userId does not match the id", async () => {
    const id = await buildCertId(base);
    expect(await verifyCertSignature({ ...base, id, userId: "attacker@example.com" })).toBe(false);
  });

  it("returns false when trackId does not match the id", async () => {
    const id = await buildCertId(base);
    expect(await verifyCertSignature({ ...base, id, trackId: "forged-track" })).toBe(false);
  });

  it("returns false when issuedAt does not match the id", async () => {
    const id = await buildCertId(base);
    expect(await verifyCertSignature({ ...base, id, issuedAt: "1999-01-01T00:00:00.000Z" })).toBe(false);
  });

  it("returns false when the secret does not match", async () => {
    const id = await buildCertId(base);
    expect(await verifyCertSignature({ ...base, id, secret: "wrong-secret" })).toBe(false);
  });

  it("returns false (never throws) for a malformed id", async () => {
    await expect(verifyCertSignature({ ...base, id: "not-a-cert" })).resolves.toBe(false);
    await expect(verifyCertSignature({ ...base, id: "" })).resolves.toBe(false);
  });

  it("rejects a length-mismatched id without short-circuiting (constant-time)", async () => {
    const id = await buildCertId(base);
    // Truncated id must still verify to false rather than partially matching.
    expect(await verifyCertSignature({ ...base, id: id.slice(0, 10) })).toBe(false);
  });
});

describe("buildCertRow", () => {
  it("returns a D1-shaped row with a signed id and revoked defaulting to 0", async () => {
    const row = await buildCertRow(base);
    const expectedId = await buildCertId(base);
    expect(row).toEqual({
      id: expectedId,
      user_id: base.userId,
      track_id: base.trackId,
      issued_at: base.issuedAt,
      revoked: 0
    });
  });

  it("produces a row whose id verifies against its own fields", async () => {
    const row = await buildCertRow(base);
    const valid = await verifyCertSignature({
      secret: SECRET,
      id: row.id,
      userId: row.user_id,
      trackId: row.track_id,
      issuedAt: row.issued_at
    });
    expect(valid).toBe(true);
  });

  it("is idempotent — re-issuing the same cert yields the same row id", async () => {
    const a = await buildCertRow(base);
    const b = await buildCertRow(base);
    expect(a.id).toBe(b.id);
  });
});
