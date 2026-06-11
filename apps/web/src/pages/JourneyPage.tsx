import { StreakCard } from "@/components/StreakCard";

/**
 * Journey skeleton (PRD 3.1 / 3.3). Hosts retention surfaces: daily streak
 * now; badges, milestones, and history land in Phase 3.3.
 */
export function JourneyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10">
      <h1 className="mb-1 text-2xl font-semibold text-foreground">Journey</h1>
      <p className="mb-6 text-sm text-muted-foreground">
        Your learning rhythm at a glance.
      </p>
      <StreakCard />
    </main>
  );
}
