import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

// Lazily imported from ConfigPanel so recharts stays out of the initial bundle
// (PRD section 6, epic 0.1 bundle budget).

export interface TrainingPoint {
  epoch: string | number;
  accuracy: number;
  f1: number;
}

export interface ConfusionPoint {
  name: string;
  value: number;
}

export function TrainingChart({
  data,
  accuracyColor,
  f1Color
}: {
  data: TrainingPoint[];
  accuracyColor: string;
  f1Color: string;
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
        <XAxis dataKey="epoch" stroke="#94a3b8" />
        <YAxis stroke="#94a3b8" domain={[0, 1]} />
        <Tooltip />
        <Line type="monotone" dataKey="accuracy" stroke={accuracyColor} strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="f1" stroke={f1Color} strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function ConfusionChart({ data }: { data: ConfusionPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
        <XAxis dataKey="name" stroke="#94a3b8" />
        <YAxis stroke="#94a3b8" />
        <Tooltip />
        <Bar dataKey="value" fill="#34d399" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
