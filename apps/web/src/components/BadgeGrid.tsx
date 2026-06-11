import { useMemo } from "react";
import { computeBadges, useScenarioStore, useStreak } from "@wireops/core";
import { scenarioCategories } from "@wireops/scenarios";
import { Award, Flame, Layers } from "lucide-react";
import type { BadgeKind } from "@wireops/core";

const KIND_ICON: Record<BadgeKind, typeof Award> = {
  domain: Award,
  modality: Layers,
  streak: Flame
};

/**
 * Earned vs unearned badge grid (PRD 3.1). Badges are recomputed
 * deterministically from completion state + the ledger-derived streak —
 * no extra persisted state, so both devices converge for free.
 */
export function BadgeGrid() {
  const completedScenarioIds = useScenarioStore((s) => s.completedScenarioIds);
  const streak = useStreak();

  const badges = useMemo(
    () =>
      computeBadges(scenarioCategories, completedScenarioIds, {
        current: streak.current,
        longest: streak.longest
      }),
    [completedScenarioIds, streak.current, streak.longest]
  );

  const earnedCount = badges.filter((b) => b.earned).length;

  return (
    <section
      className="rounded-xl border border-border bg-card/60 p-5 backdrop-blur"
      data-testid="badge-grid"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Badges
        </h2>
        <span className="text-xs tabular-nums text-muted-foreground">
          {earnedCount}/{badges.length} earned
        </span>
      </div>

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {badges.map((badge) => {
          const Icon = KIND_ICON[badge.earnedKind];
          return (
            <li
              key={badge.id}
              data-earned={badge.earned}
              aria-label={`${badge.title} — ${badge.earned ? "earned" : "locked"}`}
              className={
                badge.earned
                  ? "rounded-lg border border-primary/40 bg-primary/10 p-3"
                  : "rounded-lg border border-border bg-muted/20 p-3 opacity-50"
              }
            >
              <div className="flex items-center gap-2">
                <Icon
                  className={
                    badge.earned ? "h-4 w-4 text-primary" : "h-4 w-4 text-muted-foreground"
                  }
                  aria-hidden="true"
                />
                <span className="text-xs font-medium text-foreground">{badge.title}</span>
              </div>
              <p className="mt-1.5 text-[11px] leading-snug text-muted-foreground">
                {badge.description}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
