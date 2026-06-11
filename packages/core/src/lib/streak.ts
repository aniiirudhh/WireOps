/**
 * Ledger-derived daily streak engine (PRD 3.1, Phase 3 retention).
 *
 * The streak is NOT mutable state — it is a deterministic pure function of the
 * XP-event ledger timestamps plus a timezone and "now". Both devices replay the
 * same synced ledger (Dexie locally, D1 remotely) and converge on the same
 * streak with no extra sync surface.
 *
 * Algorithm
 * ---------
 * 1. Day bucketing: each event timestamp is mapped to a calendar day key
 *    ("YYYY-MM-DD") in the supplied IANA timezone via Intl.DateTimeFormat.
 *    No UTC-naive math — DST transitions are handled by the formatter.
 * 2. Active days = sorted distinct day keys. Day-to-day distances are computed
 *    on the calendar keys (Date.UTC of the key components), which is exact
 *    because keys are already timezone-resolved calendar dates.
 * 3. Freeze tokens (the only derived "extra" state):
 *    - Earning: 1 token is credited each time the cumulative count of distinct
 *      active days reaches a multiple of 7 (7th, 14th, 21st, ... active day).
 *    - Cap: at most 2 unused tokens may be held; a milestone reached while
 *      holding 2 is forfeited (not counted in freezeTokensEarned).
 *    - Consumption: scanning active days forward in time (oldest gap first),
 *      a gap of exactly 1 missed day is auto-covered by 1 available token
 *      (the run continues; the frozen day adds no length). Any gap of 2+
 *      missed days, or a 1-day gap with no token, breaks the run.
 * 4. current: length (count of active days) of the run that ends at the last
 *    active day, but only if that run is still "alive" relative to now:
 *    last active day is today, yesterday, or two days ago with a trailing
 *    1-missed-day gap (yesterday) covered by an available token (consumed).
 *    Otherwise current = 0.
 * 5. longest: the maximum run length ever (token-covered gaps join runs;
 *    covered days do not add length).
 * 6. Determinism: no Date.now() — "now" comes from opts.
 */

export interface StreakOptions {
  /** IANA timezone, e.g. "America/New_York". */
  timeZone: string;
  /** Reference timestamp (ms since epoch). */
  now: number;
}

export interface StreakResult {
  current: number;
  longest: number;
  freezeTokensEarned: number;
  freezeTokensUsed: number;
  freezeTokensAvailable: number;
  activeToday: boolean;
  lastActiveDay: string | null;
}

const TOKEN_HOLD_CAP = 2;
const ACTIVE_DAYS_PER_TOKEN = 7;
const MS_PER_DAY = 86_400_000;

// Intl.DateTimeFormat construction is expensive (~ms); cache one formatter per
// timezone. Bounded in practice: a session sees at most a handful of zones.
const formatterCache = new Map<string, Intl.DateTimeFormat>();

function formatterFor(timeZone: string): Intl.DateTimeFormat {
  const cached = formatterCache.get(timeZone);
  if (cached) return cached;
  // en-CA reliably yields YYYY-MM-DD.
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  });
  formatterCache.set(timeZone, formatter);
  return formatter;
}

/** Format a timestamp as a YYYY-MM-DD calendar day key in the given timezone. */
export function dayKeyFor(timeMs: number, timeZone: string): string {
  return formatterFor(timeZone).format(new Date(timeMs));
}

/** Exact calendar-day difference between two YYYY-MM-DD keys (b - a). */
function dayDiff(a: string, b: string): number {
  const [ay = 0, am = 1, ad = 1] = a.split("-").map(Number);
  const [by = 0, bm = 1, bd = 1] = b.split("-").map(Number);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / MS_PER_DAY);
}

export function computeStreak(eventTimesMs: number[], opts: StreakOptions): StreakResult {
  const { timeZone, now } = opts;
  const todayKey = dayKeyFor(now, timeZone);

  const daySet = new Set<string>();
  for (const t of eventTimesMs) {
    if (Number.isFinite(t) && t <= now) daySet.add(dayKeyFor(t, timeZone));
  }
  const days = [...daySet].sort();

  if (days.length === 0) {
    return {
      current: 0,
      longest: 0,
      freezeTokensEarned: 0,
      freezeTokensUsed: 0,
      freezeTokensAvailable: 0,
      activeToday: false,
      lastActiveDay: null
    };
  }

  let tokens = 0;
  let earned = 0;
  let used = 0;
  let run = 0;
  let longest = 0;
  let activeCount = 0;

  for (let i = 0; i < days.length; i++) {
    const day = days[i] as string;
    if (i > 0) {
      const gap = dayDiff(days[i - 1] as string, day) - 1; // missed days between active days
      if (gap === 0) {
        // consecutive — run continues
      } else if (gap === 1 && tokens > 0) {
        tokens -= 1;
        used += 1; // frozen day; run continues, adds no length
      } else {
        run = 0; // streak broken
      }
    }
    run += 1;
    longest = Math.max(longest, run);

    activeCount += 1;
    if (activeCount % ACTIVE_DAYS_PER_TOKEN === 0 && tokens < TOKEN_HOLD_CAP) {
      tokens += 1;
      earned += 1;
    }
  }

  const lastActiveDay = days[days.length - 1] as string;
  const trailingGap = dayDiff(lastActiveDay, todayKey); // 0=today, 1=yesterday, ...
  let current = run;
  if (trailingGap >= 2) {
    // Missed days so far exclude today (still actionable). Only a single
    // missed day (yesterday) can be frozen.
    if (trailingGap === 2 && tokens > 0) {
      tokens -= 1;
      used += 1;
    } else {
      current = 0;
    }
  }

  return {
    current,
    longest,
    freezeTokensEarned: earned,
    freezeTokensUsed: used,
    freezeTokensAvailable: tokens,
    activeToday: trailingGap === 0,
    lastActiveDay
  };
}
