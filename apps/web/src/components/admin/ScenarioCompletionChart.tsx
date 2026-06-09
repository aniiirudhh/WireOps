import { useMemo } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useScenarioStore } from "@wireops/core";
import { SCENARIOS } from "@wireops/scenarios";

interface BarPoint {
  readonly category: string;
  readonly count: number;
}

export function ScenarioCompletionChart() {
  const completedIds = useScenarioStore((s) => s.completedScenarioIds);

  const data = useMemo<BarPoint[]>(() => {
    const scenarioMap = new Map(SCENARIOS.map((s) => [s.id, s]));
    const categoryMap = new Map<string, number>();

    for (const id of completedIds) {
      const card = scenarioMap.get(id);
      const category = card?.category ?? "Unknown";
      categoryMap.set(category, (categoryMap.get(category) ?? 0) + 1);
    }

    return Array.from(categoryMap.entries()).map(([category, count]) => ({ category, count }));
  }, [completedIds]);

  if (data.length === 0) {
    return (
      <div className="adm-card flex h-64 items-center justify-center">
        <p style={{ fontSize: 13, color: "var(--ink-3)" }}>No completed scenarios yet.</p>
      </div>
    );
  }

  return (
    <div className="adm-card">
      <div className="adm-card-head"><h3>Completions by Category</h3></div>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data}>
          <XAxis dataKey="category" tick={{ fontSize: 11 }} stroke="#525252" />
          <YAxis allowDecimals={false} tick={{ fontSize: 11 }} stroke="#525252" />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: 8,
              fontSize: 12
            }}
          />
          <Bar
            dataKey="count"
            radius={[4, 4, 0, 0]}
            fill="#38bdf8"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
