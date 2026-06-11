// Pure compute helpers for the internal product-analytics panel (PRD 3.4).
// All inputs come from local telemetry counters and Dexie xpEvents —
// no network, no PII. Metric definitions: docs/analytics/event-taxonomy.md.

export interface FunnelStep {
  readonly event: string;
  readonly label: string;
  readonly count: number;
  /** Conversion from the previous step; null for the first step or when previous is 0. */
  readonly conversionFromPrev: number | null;
}

export interface SurfaceCtr {
  readonly surface: string;
  readonly shown: number;
  readonly clicks: number;
  /** clicks / shown; null when shown is 0. */
  readonly ctr: number | null;
}

export interface RetentionApprox {
  /** Activity on the calendar day after the first active day (this device only). */
  readonly d1: boolean | null;
  /** Activity in days 7-13 after the first active day (this device only). */
  readonly w1: boolean | null;
  readonly firstActiveDay: string | null;
  readonly activeDayCount: number;
}

interface XpEventLike {
  readonly reason: string;
  readonly createdAt: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const VALIDATION_REASON_PREFIX = "Validated scenario:";

const ACTIVATION_STEPS: ReadonlyArray<{ event: string; label: string }> = [
  { event: "land", label: "Landed" },
  { event: "demo_start", label: "Started demo" },
  { event: "validate_success", label: "Validated successfully" }
];

export function computeActivationFunnel(counts: Record<string, number>): FunnelStep[] {
  return ACTIVATION_STEPS.map((step, i) => {
    const count = counts[step.event] ?? 0;
    if (i === 0) return { ...step, count, conversionFromPrev: null };
    const prevStep = ACTIVATION_STEPS[i - 1];
    const prev = prevStep ? counts[prevStep.event] ?? 0 : 0;
    return { ...step, count, conversionFromPrev: prev > 0 ? count / prev : null };
  });
}

export function computeRecommendationCtr(counts: Record<string, number>): SurfaceCtr[] {
  return (["debrief", "home"] as const).map((surface) => {
    const shown = counts[`recommendation_shown_${surface}`] ?? 0;
    const clicks = counts[`recommendation_click_${surface}`] ?? 0;
    return { surface, shown, clicks, ctr: shown > 0 ? clicks / shown : null };
  });
}

/** Weekly Validated Scenarios: validation XP events in the trailing 7 days. */
export function computeWvs(events: readonly XpEventLike[], now: number): number {
  const cutoff = now - 7 * DAY_MS;
  return events.filter(
    (e) => e.createdAt >= cutoff && e.createdAt <= now && e.reason.startsWith(VALIDATION_REASON_PREFIX)
  ).length;
}

function dayKey(ts: number): string {
  const d = new Date(ts);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function startOfDay(ts: number): number {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/**
 * D1/W1 retention approximation from local xpEvents day buckets.
 * Single-device, guest-friendly approximation — labeled "this device only"
 * in the UI. Server-side cohorting is deferred (see event-taxonomy.md).
 */
export function computeRetentionApprox(events: readonly XpEventLike[], now: number): RetentionApprox {
  if (events.length === 0) {
    return { d1: null, w1: null, firstActiveDay: null, activeDayCount: 0 };
  }
  const dayStarts = new Set(events.map((e) => startOfDay(e.createdAt)));
  const first = Math.min(...dayStarts);
  const dayOffsets = new Set([...dayStarts].map((s) => Math.round((s - first) / DAY_MS)));
  const elapsedDays = Math.floor((now - first) / DAY_MS);

  const d1 = elapsedDays < 1 ? null : dayOffsets.has(1);
  const w1 =
    elapsedDays < 7
      ? null
      : [...dayOffsets].some((offset) => offset >= 7 && offset <= 13);

  return {
    d1,
    w1,
    firstActiveDay: dayKey(first),
    activeDayCount: dayStarts.size
  };
}

export function formatPercent(value: number | null): string {
  if (value === null) return "—";
  return `${Math.round(value * 100)}%`;
}
