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
    <div className="adm-kpis">
      {cards.map((card) => (
        <div key={card.label} className="adm-kpi">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div className="adm-kpi-l">{card.label}</div>
            <span className={card.color}><card.icon className="h-4 w-4" /></span>
          </div>
          <div className="adm-kpi-v">{card.value}</div>
        </div>
      ))}
    </div>
  );
}
