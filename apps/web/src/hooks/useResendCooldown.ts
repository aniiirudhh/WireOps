import { useCallback, useEffect, useState } from "react";

// Default client-side throttle between "Send code" requests, in seconds.
export const DEFAULT_RESEND_COOLDOWN_SECONDS = 30;

// Cap server retry hints so a clock-skewed or worst-case value cannot lock the
// button for longer than the server rate-limit window (10 minutes).
const MAX_COOLDOWN_SECONDS = 10 * 60;

// Pure: resolve the cooldown to apply from an optional server retry hint.
export function resolveCooldownSeconds(
  retryAfterSeconds: number | undefined,
  fallbackSeconds: number = DEFAULT_RESEND_COOLDOWN_SECONDS
): number {
  if (
    typeof retryAfterSeconds !== "number" ||
    !Number.isFinite(retryAfterSeconds) ||
    retryAfterSeconds <= 0
  ) {
    return fallbackSeconds;
  }
  return Math.min(Math.ceil(retryAfterSeconds), MAX_COOLDOWN_SECONDS);
}

// Pure: friendly wait message for rate-limited code requests.
export function formatRateLimitMessage(retryAfterSeconds: number | undefined): string {
  const seconds = resolveCooldownSeconds(retryAfterSeconds, DEFAULT_RESEND_COOLDOWN_SECONDS);
  if (seconds >= 90) {
    const minutes = Math.ceil(seconds / 60);
    return `Too many code requests. You can try again in about ${minutes} minutes.`;
  }
  return `Too many code requests. You can try again in ${seconds} seconds.`;
}

// One-second countdown used to gate "Resend code". Call start() after a code
// request; remaining ticks down to 0 and isCoolingDown re-enables the button.
export function useResendCooldown() {
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    if (remaining <= 0) return;
    const timer = setTimeout(() => setRemaining((value) => Math.max(0, value - 1)), 1000);
    return () => clearTimeout(timer);
  }, [remaining]);

  const start = useCallback((seconds: number = DEFAULT_RESEND_COOLDOWN_SECONDS) => {
    setRemaining(resolveCooldownSeconds(seconds));
  }, []);

  return { remaining, isCoolingDown: remaining > 0, start };
}
