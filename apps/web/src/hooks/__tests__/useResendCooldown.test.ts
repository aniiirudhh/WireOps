import { describe, expect, it } from "vitest";
import {
  DEFAULT_RESEND_COOLDOWN_SECONDS,
  formatRateLimitMessage,
  resolveCooldownSeconds
} from "../useResendCooldown";

describe("resolveCooldownSeconds", () => {
  it("uses the server hint when valid", () => {
    expect(resolveCooldownSeconds(120)).toBe(120);
    expect(resolveCooldownSeconds(45.2)).toBe(46);
  });

  it("falls back to the default for missing or invalid hints", () => {
    expect(resolveCooldownSeconds(undefined)).toBe(DEFAULT_RESEND_COOLDOWN_SECONDS);
    expect(resolveCooldownSeconds(0)).toBe(DEFAULT_RESEND_COOLDOWN_SECONDS);
    expect(resolveCooldownSeconds(-5)).toBe(DEFAULT_RESEND_COOLDOWN_SECONDS);
    expect(resolveCooldownSeconds(Number.NaN)).toBe(DEFAULT_RESEND_COOLDOWN_SECONDS);
    expect(resolveCooldownSeconds(Number.POSITIVE_INFINITY)).toBe(DEFAULT_RESEND_COOLDOWN_SECONDS);
  });

  it("caps hints at the server rate-limit window", () => {
    expect(resolveCooldownSeconds(99999)).toBe(600);
  });

  it("honors a custom fallback", () => {
    expect(resolveCooldownSeconds(undefined, 10)).toBe(10);
  });
});

describe("formatRateLimitMessage", () => {
  it("reports short waits in seconds", () => {
    expect(formatRateLimitMessage(45)).toBe(
      "Too many code requests. You can try again in 45 seconds."
    );
  });

  it("reports long waits in minutes", () => {
    expect(formatRateLimitMessage(300)).toBe(
      "Too many code requests. You can try again in about 5 minutes."
    );
  });

  it("falls back to the default cooldown when no hint is given", () => {
    expect(formatRateLimitMessage(undefined)).toContain(
      `${DEFAULT_RESEND_COOLDOWN_SECONDS} seconds`
    );
  });
});
