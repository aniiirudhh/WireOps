import { useEffect, useState } from "react";
import { liveQuery } from "dexie";
import { devSimDb } from "../lib/db";
import { computeStreak, type StreakResult } from "../lib/streak";

const EMPTY: StreakResult = {
  current: 0,
  longest: 0,
  freezeTokensEarned: 0,
  freezeTokensUsed: 0,
  freezeTokensAvailable: 0,
  activeToday: false,
  lastActiveDay: null
};

/**
 * Live, ledger-derived streak. Subscribes to the Dexie xpEvents table via
 * liveQuery and recomputes whenever events change (local writes and synced
 * ledger replays both land in xpEvents, so devices converge automatically).
 * Timezone comes from the runtime locale; "now" is sampled per recompute.
 */
export function useStreak(): StreakResult & { isLoading: boolean } {
  const [result, setResult] = useState<StreakResult | null>(null);

  useEffect(() => {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const subscription = liveQuery(() =>
      devSimDb.xpEvents.orderBy("createdAt").keys()
    ).subscribe({
      next: (keys) => {
        const times = (keys as unknown[]).filter(
          (k): k is number => typeof k === "number"
        );
        setResult(computeStreak(times, { timeZone, now: Date.now() }));
      },
      error: () => setResult(EMPTY)
    });
    return () => subscription.unsubscribe();
  }, []);

  return result ? { ...result, isLoading: false } : { ...EMPTY, isLoading: true };
}
