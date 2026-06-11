import {
  getScenarioDefinition,
  useLearningStats,
  type LearningStats
} from "@wireops/core";
import { SCENARIOS } from "@wireops/scenarios";
import { CheckCircle2, Repeat, Target } from "lucide-react";

/**
 * "Your learning stats" (PRD 3.3). Reads the LOCAL validationAttempts table:
 * Phase 2 sync converges the xp_events ledger across devices into local
 * Dexie, so local reads serve both guests and account holders. Pure SVG/text
 * rendering — no chart library is loaded on the Journey route.
 */
export function LearningStatsCard() {
  const { stats } = useLearningStats();

  return (
    <div
      className="rounded-xl border border-border bg-card/60 p-5 backdrop-blur"
      data-testid="learning-stats"
    >
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        Your learning stats
      </h2>

      {stats === null ? (
        <p className="text-sm text-muted-foreground">Loading stats...</p>
      ) : stats.totalAttempts === 0 ? (
        <p className="text-sm text-muted-foreground" data-testid="learning-stats-empty">
          No validations yet. Load a scenario and hit Validate — your retries,
          weak spots, and pacing will show up here.
        </p>
      ) : (
        <StatsBody stats={stats} />
      )}
    </div>
  );
}

function formatPercent(value: number | null): string {
  return value === null ? "—" : `${Math.round(value * 100)}%`;
}

function scenarioTitle(scenarioId: string): string {
  return SCENARIOS.find((s) => s.id === scenarioId)?.title ?? scenarioId;
}

function objectiveLabel(scenarioId: string, objectiveId: string): string {
  const objective = getScenarioDefinition(scenarioId)?.objectives.find(
    (o) => o.id === objectiveId
  );
  return objective?.label ?? objectiveId;
}

function StatsBody({ stats }: { stats: LearningStats }) {
  const { trend } = stats;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-2xl font-bold text-foreground">
            <Target className="h-5 w-5 text-primary" aria-hidden="true" />
            {stats.totalAttempts}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">Total validations</div>
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-2xl font-bold text-foreground">
            <CheckCircle2 className="h-5 w-5 text-emerald-400" aria-hidden="true" />
            {formatPercent(stats.successRate)}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">Success rate</div>
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-2xl font-bold text-foreground">
            <Repeat className="h-5 w-5 text-amber-400" aria-hidden="true" />
            {stats.averageRetriesBeforeSuccess === null
              ? "—"
              : stats.averageRetriesBeforeSuccess.toFixed(1)}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">Avg retries to pass</div>
        </div>
      </div>

      {stats.weakestObjectives.length > 0 && (
        <div>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Weakest objectives
          </h3>
          <ul className="space-y-1.5">
            {stats.weakestObjectives.map((w) => (
              <li
                key={`${w.scenarioId}-${w.objectiveId}`}
                className="flex items-baseline justify-between gap-3 text-sm"
              >
                <span className="text-foreground">
                  {objectiveLabel(w.scenarioId, w.objectiveId)}
                  <span className="ml-1.5 text-xs text-muted-foreground">
                    {scenarioTitle(w.scenarioId)}
                  </span>
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  missed ×{w.unmetCount}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <h3 className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Validation trend
        </h3>
        {trend.previousRate === null ? (
          <p className="text-sm text-muted-foreground">
            Last {Math.min(stats.totalAttempts, 10)} validations:{" "}
            <span className="text-foreground">{formatPercent(trend.recentRate)}</span>{" "}
            success. Keep validating to unlock the trend comparison.
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            Last 10: <span className="text-foreground">{formatPercent(trend.recentRate)}</span>{" "}
            vs previous 10: <span className="text-foreground">{formatPercent(trend.previousRate)}</span>{" "}
            {trend.delta !== null && (
              <span className={trend.delta >= 0 ? "text-emerald-400" : "text-amber-400"}>
                ({trend.delta >= 0 ? "+" : ""}
                {Math.round(trend.delta * 100)} pts)
              </span>
            )}
          </p>
        )}
      </div>
    </div>
  );
}
