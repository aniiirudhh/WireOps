import { describe, expect, it } from "vitest";
import { CODE_TTL_MINUTES, renderLoginCodeEmail } from "../emailTemplate";
import { CODE_TTL_MINUTES as AUTH_CODE_TTL_MINUTES } from "../auth";

describe("renderLoginCodeEmail", () => {
  const email = renderLoginCodeEmail("482913");

  it("uses a branded subject without leaking the code", () => {
    expect(email.subject).toBe("Your WireOps login code");
    expect(email.subject).not.toContain("482913");
  });

  it("includes the code in both html and text bodies", () => {
    expect(email.html).toContain("482913");
    expect(email.text).toContain("482913");
  });

  it("states the expiry matching the actual code TTL", () => {
    expect(email.html).toContain(`expires in ${CODE_TTL_MINUTES} minutes`);
    expect(email.text).toContain(`expires in ${CODE_TTL_MINUTES} minutes`);
  });

  it("keeps the TTL constant in sync with auth.ts", () => {
    expect(AUTH_CODE_TTL_MINUTES).toBe(CODE_TTL_MINUTES);
  });

  it("includes the ignore note and WireOps branding", () => {
    expect(email.html).toContain("ignore this email");
    expect(email.text).toContain("ignore this email");
    expect(email.text).toContain("WireOps");
  });

  it("has no external images or tracking pixels", () => {
    expect(email.html).not.toMatch(/<img/i);
    expect(email.html).not.toMatch(/src=/i);
    expect(email.html).not.toMatch(/url\(/i);
  });

  it("escapes html-sensitive characters in the code", () => {
    const evil = renderLoginCodeEmail('<script>"&');
    expect(evil.html).not.toContain("<script>");
    expect(evil.html).toContain("&lt;script&gt;");
  });
});
