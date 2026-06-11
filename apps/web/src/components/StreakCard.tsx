import { useStreak } from "@wireops/core";
import { CalendarCheck, Snowflake, Trophy, Zap } from "lucide-react";

/**
 * Ledger-derived daily streak summary (PRD 3.1). Lives on the Journey page —
 * NOT the top-left player panel, which stays in progress-bar mode.
 */
export function StreakCard() {
  const streak = useStreak();

  if (streak.isLoading) {
    return (
      <div className="rounded-xl border border-border bg-card/60 p-5 text-sm text-muted-foreground">
        Loading streak...
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card/60 p-5 backdrop-blur" data-testid="streak-card">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Daily streak
        </h2>
        {streak.activeToday && (
          <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs text-primary">
            <CalendarCheck className="h-3 w-3" /> Active today
          </span>
        )}
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-2xl font-bold text-foreground">
            <Zap className="h-5 w-5 text-primary" aria-hidden="true" />
            {streak.current}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">Current streak</div>
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-2xl font-bold text-foreground">
            <Trophy className="h-5 w-5 text-amber-400" aria-hidden="true" />
            {streak.longest}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">Longest streak</div>
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-2xl font-bold text-foreground">
            <Snowflake className="h-5 w-5 text-sky-400" aria-hidden="true" />
            {streak.freezeTokensAvailable}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">Freeze tokens</div>
        </div>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        Complete a scenario each day to keep your streak. Every 7 active days
        earns a freeze token (hold up to 2) that automatically covers a
        single missed day.
      </p>
    </div>
  );
}
