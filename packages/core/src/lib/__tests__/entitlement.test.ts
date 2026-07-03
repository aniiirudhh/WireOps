import { describe, it, expect } from "vitest";
import {
  deriveEntitlement,
  FREE_ENTITLEMENT,
  type ClientEntitlement
} from "../entitlement";

const NOW = 1_000_000;

describe("deriveEntitlement", () => {
  it("derives a valid pro entitlement (envelope-wrapped)", () => {
    const resp = { ok: true, data: { tier: "pro", status: "active", entitledUntil: NOW + 1000 } };
    expect(deriveEntitlement(resp, NOW)).toEqual<ClientEntitlement>({
      tier: "pro",
      status: "active",
      entitledUntil: NOW + 1000
    });
  });

  it("derives a valid pro entitlement (bare payload, no envelope)", () => {
    const resp = { tier: "pro", status: "active", entitledUntil: null };
    expect(deriveEntitlement(resp, NOW)).toEqual<ClientEntitlement>({
      tier: "pro",
      status: "active",
      entitledUntil: null
    });
  });

  it("derives a valid free entitlement", () => {
    const resp = { ok: true, data: { tier: "free", status: "none", entitledUntil: null } };
    expect(deriveEntitlement(resp, NOW)).toEqual<ClientEntitlement>({
      tier: "free",
      status: "none",
      entitledUntil: null
    });
  });

  it("falls back to FREE for malformed input", () => {
    expect(deriveEntitlement(null, NOW)).toEqual(FREE_ENTITLEMENT);
    expect(deriveEntitlement(undefined, NOW)).toEqual(FREE_ENTITLEMENT);
    expect(deriveEntitlement("nonsense", NOW)).toEqual(FREE_ENTITLEMENT);
    expect(deriveEntitlement(42, NOW)).toEqual(FREE_ENTITLEMENT);
    expect(deriveEntitlement([], NOW)).toEqual(FREE_ENTITLEMENT);
  });

  it("downgrades expired pro (now >= entitledUntil) to free", () => {
    const resp = { tier: "pro", status: "cancelled", entitledUntil: NOW };
    const result = deriveEntitlement(resp, NOW);
    expect(result.tier).toBe("free");
    // status is preserved so the UI can still explain why (e.g. cancelled).
    expect(result.status).toBe("cancelled");
  });

  it("keeps pro when entitledUntil is in the future", () => {
    const resp = { tier: "pro", status: "cancelled", entitledUntil: NOW + 1 };
    expect(deriveEntitlement(resp, NOW).tier).toBe("pro");
  });

  it("treats missing fields as free with safe defaults", () => {
    expect(deriveEntitlement({}, NOW)).toEqual<ClientEntitlement>({
      tier: "free",
      status: "none",
      entitledUntil: null
    });
  });

  it("ignores a non-numeric entitledUntil on a pro tier (no over-grant crash)", () => {
    const resp = { tier: "pro", status: "active", entitledUntil: "soon" };
    expect(deriveEntitlement(resp, NOW)).toEqual<ClientEntitlement>({
      tier: "pro",
      status: "active",
      entitledUntil: null
    });
  });

  it("never throws on arbitrary input", () => {
    expect(() => deriveEntitlement({ data: { tier: 5, status: 7, entitledUntil: {} } }, NOW)).not.toThrow();
  });
});
