import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useEntitlementStore } from "@wireops/core";
import { BadgeGrid } from "@/components/BadgeGrid";
import { LearningStatsCard } from "@/components/LearningStatsCard";
import { SkillTree } from "@/components/SkillTree";
import { StreakCard } from "@/components/StreakCard";

/**
 * Journey page (PRD 3.1 + 3.3). Retention surfaces: daily streak, per-domain
 * skill tree (visual guidance only — nothing is hard-locked), badges, and
 * learning analytics derived from locally persisted validation attempts.
 */
export function JourneyPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Post-checkout return (Task 4.8): Dodo redirects to /journey?upgraded=1.
  // Re-derive the UX entitlement from the server, then strip the param so a
  // refresh or share does not re-trigger it. UX only — never grants access.
  useEffect(() => {
    if (searchParams.get("upgraded") !== "1") return;
    void useEntitlementStore.getState().refresh();
    const next = new URLSearchParams(searchParams);
    next.delete("upgraded");
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-10">
      <div>
        <h1 className="mb-1 text-2xl font-semibold text-foreground">Journey</h1>
        <p className="text-sm text-muted-foreground">
          Your learning rhythm at a glance.
        </p>
      </div>
      <StreakCard />
      <LearningStatsCard />
      <BadgeGrid />
      <SkillTree />
    </main>
  );
}
