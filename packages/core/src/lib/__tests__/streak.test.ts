import { describe, expect, it } from "vitest";
import { computeStreak, dayKeyFor } from "../streak";

const TZ = "America/New_York";

/** Timestamp for a local time in a timezone-agnostic-ish way: build from UTC then adjust via known offsets in tests where needed. For most tests we use noon UTC, which is mid-day in NY (EST/EDT) — safely inside the same calendar day. */
function nyNoon(isoDay: string): number {
  // 17:00 UTC == 12:00 EST / 13:00 EDT — always isoDay in America/New_York.
  return Date.parse(`${isoDay}T17:00:00Z`);
}

function run(days: string[], nowDay: string, timeZone = TZ) {
  return computeStreak(days.map(nyNoon), { timeZone, now: nyNoon(nowDay) });
}

describe("computeStreak", () => {
  it("returns zeros for empty input", () => {
    const r = computeStreak([], { timeZone: TZ, now: nyNoon("2026-06-10") });
    expect(r).toEqual({
      current: 0,
      longest: 0,
      freezeTokensEarned: 0,
      freezeTokensUsed: 0,
      freezeTokensAvailable: 0,
      activeToday: false,
      lastActiveDay: null
    });
  });

  it("counts consecutive days ending today", () => {
    const r = run(["2026-06-08", "2026-06-09", "2026-06-10"], "2026-06-10");
    expect(r.current).toBe(3);
    expect(r.longest).toBe(3);
    expect(r.activeToday).toBe(true);
    expect(r.lastActiveDay).toBe("2026-06-10");
  });

  it("keeps streak alive when last activity was yesterday", () => {
    const r = run(["2026-06-08", "2026-06-09"], "2026-06-10");
    expect(r.current).toBe(2);
    expect(r.activeToday).toBe(false);
  });

  it("multiple events in one day count as one active day", () => {
    const t = nyNoon("2026-06-10");
    const r = computeStreak([t, t + 1000, t + 2000], { timeZone: TZ, now: t + 3000 });
    expect(r.current).toBe(1);
    expect(r.longest).toBe(1);
  });

  it("a 2+ day gap with no tokens breaks the streak", () => {
    const r = run(["2026-06-01", "2026-06-02", "2026-06-05", "2026-06-06"], "2026-06-06");
    expect(r.current).toBe(2);
    expect(r.longest).toBe(2);
  });

  it("a 1-day gap with no tokens breaks the streak", () => {
    const r = run(["2026-06-01", "2026-06-02", "2026-06-04"], "2026-06-04");
    expect(r.current).toBe(1);
    expect(r.longest).toBe(2);
  });

  it("current is 0 when last activity was 2+ days ago and no token", () => {
    const r = run(["2026-06-05", "2026-06-06"], "2026-06-10");
    expect(r.current).toBe(0);
    expect(r.longest).toBe(2);
    expect(r.lastActiveDay).toBe("2026-06-06");
  });

  it("earns a token after 7 active days and covers a single-day gap", () => {
    // 7 consecutive days -> 1 token; skip 1 day; continue.
    const days = [
      "2026-06-01", "2026-06-02", "2026-06-03", "2026-06-04",
      "2026-06-05", "2026-06-06", "2026-06-07",
      // 06-08 missed (frozen)
      "2026-06-09"
    ];
    const r = run(days, "2026-06-09");
    expect(r.freezeTokensEarned).toBe(1);
    expect(r.freezeTokensUsed).toBe(1);
    expect(r.freezeTokensAvailable).toBe(0);
    expect(r.current).toBe(8); // 8 active days; frozen day adds no length
    expect(r.longest).toBe(8);
  });

  it("token does not cover a 2-day gap", () => {
    const days = [
      "2026-06-01", "2026-06-02", "2026-06-03", "2026-06-04",
      "2026-06-05", "2026-06-06", "2026-06-07",
      // 06-08 + 06-09 missed
      "2026-06-10"
    ];
    const r = run(days, "2026-06-10");
    expect(r.freezeTokensUsed).toBe(0);
    expect(r.freezeTokensAvailable).toBe(1);
    expect(r.current).toBe(1);
    expect(r.longest).toBe(7);
  });

  it("caps held tokens at 2 (third milestone forfeited)", () => {
    // 21 consecutive active days = 3 milestones, but cap holds at 2.
    const days = Array.from({ length: 21 }, (_, i) =>
      `2026-05-${String(10 + i).padStart(2, "0")}`
    );
    const r = run(days, "2026-05-30");
    expect(r.freezeTokensEarned).toBe(2);
    expect(r.freezeTokensAvailable).toBe(2);
    expect(r.current).toBe(21);
  });

  it("consumes tokens oldest-gap-first scanning forward", () => {
    // Earn 1 token on day 7. Two later 1-day gaps: only the first is covered.
    const days = [
      "2026-06-01", "2026-06-02", "2026-06-03", "2026-06-04",
      "2026-06-05", "2026-06-06", "2026-06-07",
      "2026-06-09", // gap on 06-08 — covered
      "2026-06-11" // gap on 06-10 — no token left, breaks
    ];
    const r = run(days, "2026-06-11");
    expect(r.freezeTokensUsed).toBe(1);
    expect(r.freezeTokensAvailable).toBe(0);
    expect(r.current).toBe(1);
    expect(r.longest).toBe(8);
  });

  it("uses a token for the trailing gap (last active 2 days ago, missed yesterday)", () => {
    const days = [
      "2026-06-01", "2026-06-02", "2026-06-03", "2026-06-04",
      "2026-06-05", "2026-06-06", "2026-06-07"
    ];
    const r = run(days, "2026-06-09"); // 06-08 missed, today 06-09 still actionable
    expect(r.current).toBe(7);
    expect(r.freezeTokensUsed).toBe(1);
    expect(r.freezeTokensAvailable).toBe(0);
    expect(r.activeToday).toBe(false);
  });

  it("longest survives even when current resets", () => {
    const days = [
      "2026-05-01", "2026-05-02", "2026-05-03", "2026-05-04", "2026-05-05",
      "2026-06-09", "2026-06-10"
    ];
    const r = run(days, "2026-06-10");
    expect(r.longest).toBe(5);
    expect(r.current).toBe(2);
  });

  it("ignores events after now", () => {
    const r = computeStreak([nyNoon("2026-06-10"), nyNoon("2026-06-12")], {
      timeZone: TZ,
      now: nyNoon("2026-06-10")
    });
    expect(r.current).toBe(1);
    expect(r.lastActiveDay).toBe("2026-06-10");
  });

  it("is deterministic for identical inputs", () => {
    const events = [nyNoon("2026-06-08"), nyNoon("2026-06-09"), nyNoon("2026-06-10")];
    const opts = { timeZone: TZ, now: nyNoon("2026-06-10") };
    expect(computeStreak(events, opts)).toEqual(computeStreak([...events], { ...opts }));
  });

  it("gap between day 6 and 7 with zero tokens breaks the run; token earned at cumulative day 7 is not retroactive", () => {
    // Days 1-6 consecutive, miss one day, then day 7. No token exists when the
    // gap is evaluated; the token earned upon reaching the 7th cumulative
    // active day must NOT retroactively cover the earlier gap.
    const days = [
      "2026-06-01",
      "2026-06-02",
      "2026-06-03",
      "2026-06-04",
      "2026-06-05",
      "2026-06-06",
      // 2026-06-07 missed — no tokens available yet
      "2026-06-08"
    ];
    const r = run(days, "2026-06-08");
    expect(r.current).toBe(1); // run broke at the gap, restarted on day 7
    expect(r.longest).toBe(6);
    expect(r.freezeTokensEarned).toBe(1); // earned at 7th cumulative active day
    expect(r.freezeTokensUsed).toBe(0); // never spent retroactively
    expect(r.freezeTokensAvailable).toBe(1);
  });

  describe("timezone day boundaries", () => {
    it("buckets the same instant into different days per timezone", () => {
      // 2026-06-10T03:30:00Z = 06-09 23:30 in NY, 06-10 09:00 in Kolkata.
      const t = Date.parse("2026-06-10T03:30:00Z");
      expect(dayKeyFor(t, "America/New_York")).toBe("2026-06-09");
      expect(dayKeyFor(t, "Asia/Kolkata")).toBe("2026-06-10");
    });

    it("23:30 and next-day 00:30 local are distinct consecutive days", () => {
      const a = Date.parse("2026-06-10T03:30:00Z"); // NY 06-09 23:30
      const b = Date.parse("2026-06-10T04:30:00Z"); // NY 06-10 00:30
      const r = computeStreak([a, b], { timeZone: TZ, now: b });
      expect(r.current).toBe(2);
      expect(r.activeToday).toBe(true);
    });
  });

  describe("DST transitions (America/New_York)", () => {
    it("spring forward 2026-03-08: streak spans the 23-hour day", () => {
      // Events at noon local on 03-07, 03-08 (DST start), 03-09.
      const events = [
        Date.parse("2026-03-07T17:00:00Z"), // EST noon
        Date.parse("2026-03-08T17:00:00Z"), // EDT 13:00 — still 03-08
        Date.parse("2026-03-09T16:00:00Z") // EDT noon
      ];
      const r = computeStreak(events, { timeZone: TZ, now: Date.parse("2026-03-09T16:00:00Z") });
      expect(r.current).toBe(3);
      expect(r.longest).toBe(3);
    });

    it("fall back 2026-11-01: repeated hour stays one day", () => {
      // 05:30Z = 01:30 EDT, 06:30Z = 01:30 EST — both 2026-11-01 locally.
      const events = [
        Date.parse("2026-10-31T16:00:00Z"),
        Date.parse("2026-11-01T05:30:00Z"),
        Date.parse("2026-11-01T06:30:00Z")
      ];
      const r = computeStreak(events, { timeZone: TZ, now: Date.parse("2026-11-01T17:00:00Z") });
      expect(r.current).toBe(2);
      expect(r.longest).toBe(2);
    });
  });
});
