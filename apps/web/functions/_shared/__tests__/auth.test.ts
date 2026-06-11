import { describe, expect, it } from "vitest";
import { displaySessionId, roleSatisfies, validateDeleteConfirmation } from "../auth";

describe("roleSatisfies", () => {
  it("admin satisfies every role", () => {
    expect(roleSatisfies("Admin", "Admin")).toBe(true);
    expect(roleSatisfies("Admin", "Reviewer")).toBe(true);
    expect(roleSatisfies("Admin", "Developer")).toBe(true);
  });

  it("reviewer satisfies reviewer and developer but not admin", () => {
    expect(roleSatisfies("Reviewer", "Admin")).toBe(false);
    expect(roleSatisfies("Reviewer", "Reviewer")).toBe(true);
    expect(roleSatisfies("Reviewer", "Developer")).toBe(true);
  });

  it("developer satisfies only developer", () => {
    expect(roleSatisfies("Developer", "Admin")).toBe(false);
    expect(roleSatisfies("Developer", "Reviewer")).toBe(false);
    expect(roleSatisfies("Developer", "Developer")).toBe(true);
  });

  it("rejects unknown role values defensively", () => {
    expect(roleSatisfies("hacker" as never, "Developer")).toBe(false);
    expect(roleSatisfies("Admin", "superuser" as never)).toBe(false);
  });
});

describe("validateDeleteConfirmation", () => {
  it("accepts the exact DELETE confirmation", () => {
    expect(validateDeleteConfirmation({ confirm: "DELETE" }).ok).toBe(true);
  });

  it("rejects missing, wrong-case, or non-string confirmations", () => {
    expect(validateDeleteConfirmation(null).ok).toBe(false);
    expect(validateDeleteConfirmation({}).ok).toBe(false);
    expect(validateDeleteConfirmation({ confirm: "delete" }).ok).toBe(false);
    expect(validateDeleteConfirmation({ confirm: true }).ok).toBe(false);
    expect(validateDeleteConfirmation("DELETE").ok).toBe(false);
  });

  it("returns a user-facing message on failure", () => {
    const result = validateDeleteConfirmation({});
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.message).toContain("DELETE");
  });
});

describe("displaySessionId", () => {
  it("truncates a token hash and never returns the full value", () => {
    const hash = "a".repeat(64);
    const id = displaySessionId(hash);
    expect(id).toHaveLength(12);
    expect(hash.startsWith(id)).toBe(true);
    expect(id).not.toBe(hash);
  });
});
