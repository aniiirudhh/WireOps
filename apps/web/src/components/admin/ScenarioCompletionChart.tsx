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

  const data = useMemo<readonly BarPoint[]>(() => {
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
      <div className="flex h-64 items-center justify-center rounded-xl border border-border bg-card/60 backdrop-blur-md">
        <p className="text-sm text-muted-foreground">No completed scenarios yet.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card/60 p-5 backdrop-blur-md">
      <h3 className="mb-4 text-sm font-medium text-muted-foreground">Completions by Category</h3>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data as BarPoint[]}>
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
