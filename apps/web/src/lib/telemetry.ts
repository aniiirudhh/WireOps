// Crash-free session baseline (PRD section 6, epic 0.5). Local-only, no PII:
// counts sessions and whether an uncaught error occurred in each. Errors
// themselves are captured to the Dexie system log by main.tsx listeners.

const COUNTS_KEY = "wireops-telemetry-sessions";

interface SessionCounts {
  total: number;
  errored: number;
}

function readCounts(): SessionCounts {
  try {
    const raw = localStorage.getItem(COUNTS_KEY);
    if (!raw) return { total: 0, errored: 0 };
    const parsed = JSON.parse(raw) as Partial<SessionCounts>;
    return {
      total: Number.isFinite(parsed.total) ? Number(parsed.total) : 0,
      errored: Number.isFinite(parsed.errored) ? Number(parsed.errored) : 0
    };
  } catch {
    return { total: 0, errored: 0 };
  }
}

function writeCounts(counts: SessionCounts) {
  try {
    localStorage.setItem(COUNTS_KEY, JSON.stringify(counts));
  } catch {}
}

let sessionErrored = false;

export function initTelemetry() {
  writeCounts({ ...readCounts(), total: readCounts().total + 1 });

  const markErrored = () => {
    if (sessionErrored) return;
    sessionErrored = true;
    const counts = readCounts();
    writeCounts({ ...counts, errored: counts.errored + 1 });
  };

  window.addEventListener("error", markErrored);
  window.addEventListener("unhandledrejection", markErrored);

  trackEvent("land");
}

// Activation funnel counters (PRD section 7, epic 1.1). Local-only, no PII.
const FUNNEL_KEY = "wireops-telemetry-funnel";

export type FunnelEvent =
  | "land"
  | "demo_start"
  | "scenario_start"
  | "validate_attempt"
  | "validate_success"
  | "tutorial_complete"
  // Recommendation surfaces (PRD 3.2): shown = impression (deduped per
  // surface open), click = click-through. CTR = click / shown per surface.
  | "recommendation_shown_debrief"
  | "recommendation_click_debrief"
  | "recommendation_shown_home"
  | "recommendation_click_home";

export function trackEvent(event: FunnelEvent) {
  try {
    const raw = localStorage.getItem(FUNNEL_KEY);
    const counts = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    localStorage.setItem(FUNNEL_KEY, JSON.stringify({ ...counts, [event]: (counts[event] ?? 0) + 1 }));
  } catch {}
}

export function funnelSnapshot(): Record<string, number> {
  try {
    const raw = localStorage.getItem(FUNNEL_KEY);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

export function crashFreeRate(): number | null {
  const counts = readCounts();
  if (counts.total === 0) return null;
  return (counts.total - counts.errored) / counts.total;
}
