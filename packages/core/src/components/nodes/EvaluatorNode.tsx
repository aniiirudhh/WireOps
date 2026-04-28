import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { motion } from "framer-motion";
import { BarChart3 } from "lucide-react";
import type { RuntimeInfraNodeData } from "../../types/simulation";

interface EvaluatorNodeData extends RuntimeInfraNodeData {
  accuracy?: number;
  f1Score?: number;
  confusionTotal?: number;
  successCriteriaMet?: boolean;
}

function toClassName(parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

function toPercent(value: number | undefined): string {
  return `${Math.round((value ?? 0.9) * 100)}%`;
}

export const EvaluatorNode = memo(function EvaluatorNode({ id, data, selected }: NodeProps) {
  const runtimeData = data as EvaluatorNodeData;

  return (
    <motion.div
      layout
      initial={{ opacity: 0.72, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.985 }}
      transition={{ duration: 0.2 }}
      role="button"
      tabIndex={0}
      aria-label={`${runtimeData.label} evaluator node`}
      onDoubleClick={() => runtimeData.onOpenConfig?.(id)}
      onClick={() => runtimeData.onHighlightNode?.(id)}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          runtimeData.onOpenConfig?.(id);
        }
      }}
      className={toClassName([
        "min-w-52 rounded-xl border bg-slate-950/90 p-3 text-slate-100 shadow-lg backdrop-blur-sm",
        "bg-gradient-to-br from-emerald-500/20 to-teal-500/10",
        selected || runtimeData.highlighted ? "ring-2 ring-sky-400/70 border-sky-300/70" : "border-slate-700/70"
      ])}
    >
      <Handle type="target" position={Position.Left} className="!h-3 !w-3 !border-slate-300 !bg-emerald-400" />
      <Handle type="source" position={Position.Right} className="!h-3 !w-3 !border-slate-300 !bg-emerald-400" />

      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-400">Evaluation</p>
          <h3 className="text-sm font-semibold leading-tight">{runtimeData.label}</h3>
        </div>
        <BarChart3 className="h-4 w-4 text-emerald-200" aria-hidden="true" />
      </div>

      <p className="mt-2 text-xs text-slate-300">{runtimeData.description}</p>

      <div className="mt-3 grid grid-cols-3 gap-1.5 text-[11px]">
        <div className="rounded-md bg-slate-800/80 px-2 py-1 text-center">Acc {toPercent(runtimeData.accuracy)}</div>
        <div className="rounded-md bg-slate-800/80 px-2 py-1 text-center">F1 {toPercent(runtimeData.f1Score)}</div>
        <div className="rounded-md bg-slate-800/80 px-2 py-1 text-center">CM {runtimeData.confusionTotal ?? 128}</div>
      </div>

      <div
        className={toClassName([
          "mt-3 rounded-md border px-2 py-1.5 text-[11px]",
          runtimeData.successCriteriaMet ?? true
            ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-200"
            : "border-amber-400/40 bg-amber-500/10 text-amber-200"
        ])}
      >
        {runtimeData.successCriteriaMet ?? true ? "Success criteria on track" : "Success criteria at risk"}
      </div>
    </motion.div>
  );
});
