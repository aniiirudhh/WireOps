import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { motion } from "framer-motion";
import { BrainCircuit } from "lucide-react";
import type { RuntimeInfraNodeData } from "../../types/simulation";

interface ModelTrainerData extends RuntimeInfraNodeData {
  epochs?: number;
  batchSize?: number;
  imageSize?: number;
  trainingProgress?: number;
}

function toClassName(parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export const ModelTrainerNode = memo(function ModelTrainerNode({ id, data, selected }: NodeProps) {
  const runtimeData = data as ModelTrainerData;
  const progress = Math.max(0, Math.min(runtimeData.trainingProgress ?? 48, 100));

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
      aria-label={`${runtimeData.label} model trainer node`}
      onDoubleClick={() => runtimeData.onOpenConfig?.(id)}
      onClick={() => runtimeData.onHighlightNode?.(id)}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          runtimeData.onOpenConfig?.(id);
        }
      }}
      className={toClassName([
        "min-w-52 rounded-xl border bg-slate-950/90 p-3 text-slate-100 shadow-lg backdrop-blur-sm",
        "bg-gradient-to-br from-fuchsia-500/20 to-violet-500/10",
        selected || runtimeData.highlighted ? "ring-2 ring-sky-400/70 border-sky-300/70" : "border-slate-700/70"
      ])}
    >
      <Handle type="target" position={Position.Left} className="!h-3 !w-3 !border-slate-300 !bg-fuchsia-400" />
      <Handle type="source" position={Position.Right} className="!h-3 !w-3 !border-slate-300 !bg-fuchsia-400" />

      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-400">Training</p>
          <h3 className="text-sm font-semibold leading-tight">{runtimeData.label}</h3>
        </div>
        <BrainCircuit className="h-4 w-4 text-fuchsia-200" aria-hidden="true" />
      </div>

      <p className="mt-2 text-xs text-slate-300">{runtimeData.description}</p>

      <div className="mt-3 grid grid-cols-3 gap-1.5 text-[11px]">
        <div className="rounded-md bg-slate-800/80 px-2 py-1 text-center">{runtimeData.epochs ?? 12} epochs</div>
        <div className="rounded-md bg-slate-800/80 px-2 py-1 text-center">B{runtimeData.batchSize ?? 32}</div>
        <div className="rounded-md bg-slate-800/80 px-2 py-1 text-center">{runtimeData.imageSize ?? 224}px</div>
      </div>

      <div className="mt-3">
        <div className="mb-1 flex items-center justify-between text-[11px] text-slate-300">
          <span>Live run</span>
          <span>{progress}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-800">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-fuchsia-400 to-violet-400"
            initial={{ width: "0%" }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        </div>
      </div>
    </motion.div>
  );
});
