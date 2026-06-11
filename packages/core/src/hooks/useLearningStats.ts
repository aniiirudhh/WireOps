import { useEffect, useState } from "react";
import { liveQuery } from "dexie";
import { devSimDb } from "../lib/db";
import { computeLearningStats, type LearningStats } from "../lib/learningStats";

/**
 * Live learning analytics (PRD 3.3). Subscribes to the local Dexie
 * validationAttempts table via liveQuery and recomputes on every write.
 * Local reads serve both guests and account holders: Phase 2 sync converges
 * the cross-device ledger into local Dexie.
 */
export function useLearningStats(): { stats: LearningStats | null; isLoading: boolean } {
  const [stats, setStats] = useState<LearningStats | null>(null);

  useEffect(() => {
    const subscription = liveQuery(() => devSimDb.validationAttempts.toArray()).subscribe({
      next: (attempts) => setStats(computeLearningStats(attempts)),
      error: () => setStats(computeLearningStats([]))
    });
    return () => subscription.unsubscribe();
  }, []);

  return { stats, isLoading: stats === null };
}
