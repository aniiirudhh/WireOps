import { useEffect, useState } from "react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { devSimDb, type XPEventRecord } from "@wireops/core";

interface ChartPoint {
  readonly date: string;
  readonly xp: number;
}

function buildCumulativeData(events: readonly XPEventRecord[]): readonly ChartPoint[] {
  if (events.length === 0) return [];

  const sorted = [...events].sort((a, b) => a.createdAt - b.createdAt);
  let cumulative = 0;

  const dayMap = new Map<string, number>();
  for (const event of sorted) {
    cumulative += event.delta;
    const d = new Date(event.createdAt);
    const day = `${d.toLocaleDateString("en-US", { month: "short" })} ${d.getDate()}`;
    dayMap.set(day, cumulative);
  }

  return Array.from(dayMap.entries()).map(([date, xp]) => ({ date, xp }));
}

export function XPHistoryChart() {
  const [data, setData] = useState<readonly ChartPoint[]>([]);

  useEffect(() => {
    void devSimDb.xpEvents
      .orderBy("createdAt")
      .limit(1000)
      .toArray()
      .then((events) => setData(buildCumulativeData(events)));
  }, []);

  if (data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-border bg-card/60 backdrop-blur-md">
        <p className="text-sm text-muted-foreground">No XP data yet. Complete scenarios to see your progress.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card/60 p-5 backdrop-blur-md">
      <h3 className="mb-4 text-sm font-medium text-muted-foreground">Cumulative XP Over Time</h3>
      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={data as ChartPoint[]}>
          <defs>
            <linearGradient id="xpGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#525252" />
          <YAxis tick={{ fontSize: 11 }} stroke="#525252" />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: 8,
              fontSize: 12
            }}
          />
          <Area
            type="monotone"
            dataKey="xp"
            stroke="#38bdf8"
            strokeWidth={2}
            fill="url(#xpGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
