import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { motion } from "framer-motion";
import { Database } from "lucide-react";
import type { RuntimeInfraNodeData } from "../../types/simulation";

interface DatasetFetcherData extends RuntimeInfraNodeData {
  datasetSource?: string;
  fetchLimit?: number;
  validationRulesCount?: number;
}

function toClassName(parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export const DatasetFetcherNode = memo(function DatasetFetcherNode({ id, data, selected }: NodeProps) {
  const runtimeData = data as DatasetFetcherData;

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
      aria-label={`${runtimeData.label} dataset fetcher node`}
      onDoubleClick={() => runtimeData.onOpenConfig?.(id)}
      onClick={() => runtimeData.onHighlightNode?.(id)}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          runtimeData.onOpenConfig?.(id);
        }
      }}
      className={toClassName([
        "min-w-52 rounded-xl border bg-slate-950/90 p-3 text-slate-100 shadow-lg backdrop-blur-sm",
        "bg-gradient-to-br from-cyan-500/20 to-sky-500/10",
        selected || runtimeData.highlighted ? "ring-2 ring-sky-400/70 border-sky-300/70" : "border-slate-700/70"
      ])}
    >
      <Handle type="target" position={Position.Left} className="!h-3 !w-3 !border-slate-300 !bg-cyan-400" />
      <Handle type="source" position={Position.Right} className="!h-3 !w-3 !border-slate-300 !bg-cyan-400" />

      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-400">Dataset</p>
          <h3 className="text-sm font-semibold leading-tight">{runtimeData.label}</h3>
        </div>
        <Database className="h-4 w-4 text-cyan-200" aria-hidden="true" />
      </div>

      <p className="mt-2 text-xs text-slate-300">{runtimeData.description}</p>

      <div className="mt-3 grid grid-cols-3 gap-1.5 text-[11px]">
        <div className="rounded-md bg-slate-800/80 px-2 py-1 text-center">{runtimeData.datasetSource ?? "API"}</div>
        <div className="rounded-md bg-slate-800/80 px-2 py-1 text-center">{runtimeData.fetchLimit ?? 1000} rows</div>
        <div className="rounded-md bg-slate-800/80 px-2 py-1 text-center">{runtimeData.validationRulesCount ?? 3} rules</div>
      </div>
    </motion.div>
  );
});
