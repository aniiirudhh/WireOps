import { describe, expect, it } from "vitest";
import { decideProContentAccess } from "../proContentGate";

describe("decideProContentAccess", () => {
  it("returns 401 for a missing session regardless of other inputs", () => {
    const decision = decideProContentAccess({
      hasSession: false,
      entitlement: "entitled",
      knownId: true
    });
    expect(decision).toMatchObject({ kind: "unauthorized", status: 401 });
  });

  it("returns 503 when the billing schema is missing (entitlement unverifiable)", () => {
    const decision = decideProContentAccess({
      hasSession: true,
      entitlement: "schema-missing",
      knownId: true
    });
    expect(decision).toMatchObject({ kind: "unavailable", status: 503 });
  });

  it("returns 403 for an authenticated but unentitled user", () => {
    const decision = decideProContentAccess({
      hasSession: true,
      entitlement: "not-entitled",
      knownId: true
    });
    expect(decision).toMatchObject({ kind: "forbidden", status: 403 });
  });

  it("returns 403 (not 404) for an unentitled user probing an unknown id", () => {
    const decision = decideProContentAccess({
      hasSession: true,
      entitlement: "not-entitled",
      knownId: false
    });
    expect(decision).toMatchObject({ kind: "forbidden", status: 403 });
  });

  it("returns 404 for an entitled user requesting an unknown id", () => {
    const decision = decideProContentAccess({
      hasSession: true,
      entitlement: "entitled",
      knownId: false
    });
    expect(decision).toMatchObject({ kind: "not_found", status: 404 });
  });

  it("returns 200 for an entitled user requesting a known id", () => {
    const decision = decideProContentAccess({
      hasSession: true,
      entitlement: "entitled",
      knownId: true
    });
    expect(decision).toMatchObject({ kind: "ok", status: 200 });
  });
});
