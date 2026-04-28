import { useEffect, useState } from "react";
import { Activity, Award, BookOpen, Zap } from "lucide-react";
import { devSimDb, useProgressStore, useScenarioStore } from "@wireops/core";

interface StatCard {
  readonly label: string;
  readonly value: string;
  readonly icon: React.ElementType;
  readonly color: string;
}

export function AnalyticsSummaryCards() {
  const xp = useProgressStore((s) => s.xp);
  const completedIds = useScenarioStore((s) => s.completedScenarioIds);
  const [sessionCount, setSessionCount] = useState(0);

  useEffect(() => {
    void devSimDb.sessions.count().then(setSessionCount);
  }, []);

  const completedCount = completedIds.length;
  const avgXp = completedCount > 0 ? Math.round(xp / completedCount) : 0;

  const cards: readonly StatCard[] = [
    { label: "Total XP", value: xp.toLocaleString(), icon: Zap, color: "text-sky-400" },
    { label: "Scenarios Completed", value: String(completedCount), icon: BookOpen, color: "text-violet-400" },
    { label: "Sessions", value: String(sessionCount), icon: Activity, color: "text-rose-400" },
    { label: "Avg XP / Scenario", value: String(avgXp), icon: Award, color: "text-emerald-400" }
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-xl border border-border bg-card/60 p-5 backdrop-blur-md"
        >
          <div className="flex items-center gap-3">
            <div className={`rounded-lg bg-card p-2 ${card.color}`}>
              <card.icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{card.label}</p>
              <p className="text-2xl font-semibold">{card.value}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
