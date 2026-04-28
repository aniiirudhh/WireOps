import { memo } from "react";
import type { LucideIcon } from "lucide-react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { motion } from "framer-motion";
import type { InfraNodeType, RuntimeInfraNodeData, NodeConfig } from "../../types/simulation";
import { deriveCapacityMetrics } from "../../utils/nodePerformance";

interface InfraNodeCardProps extends NodeProps {
  icon: LucideIcon;
  nodeType: InfraNodeType;
}

interface StatChip {
  label: string;
  value: string | number;
}

const HANDLE_COLOR_MAP: Record<InfraNodeType, string> = {
  vpc: "!bg-sky-400",
  lb: "!bg-sky-400",
  ec2: "!bg-sky-400",
  rds: "!bg-sky-400",
  lambda: "!bg-amber-400",
  apigateway: "!bg-amber-400",
  cloudfront: "!bg-amber-400",
  s3: "!bg-violet-400",
  redis: "!bg-violet-400",
  monitor: "!bg-rose-400",
  datasetFetcher: "!bg-fuchsia-400",
  modelTrainer: "!bg-fuchsia-400",
  evaluator: "!bg-fuchsia-400",
  mlopsDeployer: "!bg-fuchsia-400"
};

const CATEGORY_ACCENT_MAP: Record<InfraNodeType, string> = {
  vpc: "bg-gradient-to-br from-sky-500/20 to-sky-500/10",
  lb: "bg-gradient-to-br from-sky-500/20 to-sky-500/10",
  ec2: "bg-gradient-to-br from-sky-500/20 to-sky-500/10",
  rds: "bg-gradient-to-br from-sky-500/20 to-sky-500/10",
  lambda: "bg-gradient-to-br from-amber-500/20 to-amber-500/10",
  apigateway: "bg-gradient-to-br from-amber-500/20 to-amber-500/10",
  cloudfront: "bg-gradient-to-br from-amber-500/20 to-amber-500/10",
  s3: "bg-gradient-to-br from-violet-500/20 to-violet-500/10",
  redis: "bg-gradient-to-br from-violet-500/20 to-violet-500/10",
  monitor: "bg-gradient-to-br from-rose-500/20 to-rose-500/10",
  datasetFetcher: "bg-gradient-to-br from-fuchsia-500/20 to-fuchsia-500/10",
  modelTrainer: "bg-gradient-to-br from-fuchsia-500/20 to-fuchsia-500/10",
  evaluator: "bg-gradient-to-br from-fuchsia-500/20 to-fuchsia-500/10",
  mlopsDeployer: "bg-gradient-to-br from-fuchsia-500/20 to-fuchsia-500/10"
};

function resolvePrimaryMetric(nodeType: InfraNodeType, config: NodeConfig): { value: string; label: string } {
  switch (nodeType) {
    case "ec2": return { value: `${config.cpu * 200}/s`, label: "Req/s" };
    case "rds": return { value: `${config.ram * 10}`, label: "Connections" };
    case "lb": return { value: `${config.cpu * 200}/s`, label: "RPS" };
    case "vpc": return { value: `${config.cpu}`, label: "Subnets" };
    case "lambda": return { value: `${config.cpu * 100}/s`, label: "Invoc/s" };
    case "s3": return { value: `${config.cpu * 1000}/s`, label: "Req/s" };
    case "redis": return { value: `${config.ram * 3}%`, label: "Hit Rate" };
    case "apigateway": return { value: `${config.cpu * 500}/s`, label: "RPS" };
    case "cloudfront": return { value: `${config.cpu * 3}`, label: "Edge PoPs" };
    default: return { value: `${Math.round(deriveCapacityMetrics(config).throughput)}`, label: "Throughput" };
  }
}

function resolveSecondaryChips(nodeType: InfraNodeType, config: NodeConfig): StatChip[] {
  switch (nodeType) {
    case "ec2": return [{ label: "RAM", value: config.ram }, { label: "Cost", value: `$${config.cost}` }];
    case "vpc": return [{ label: "Routes", value: config.ram }, { label: "Cost", value: `$${config.cost}` }];
    case "lb": return [
      { label: "Algorithm", value: config.cost < 80 ? "RR" : config.cost < 150 ? "LC" : "IH" },
      { label: "Checks", value: `${Math.floor(config.ram / 2)}s` }
    ];
    case "rds": return [
      { label: "Storage", value: `${Math.floor(config.cost / 2)} GB` },
      { label: "Replication", value: config.cpu >= 8 ? "Multi-AZ" : config.cpu >= 4 ? "Read" : "Single" }
    ];
    case "lambda": return [{ label: "Timeout", value: `${Math.floor(config.ram / 2)}s` }, { label: "Cost", value: `$${config.cost}` }];
    case "s3": return [{ label: "Storage", value: `${Math.floor(config.cost / 2)} GB` }, { label: "Cost", value: `$${config.cost}` }];
    case "redis": return [{ label: "Max Mem", value: `${Math.floor(config.cost / 4)} GB` }, { label: "Cost", value: `$${config.cost}` }];
    case "apigateway": return [
      { label: "Auth", value: config.cost < 80 ? "Key" : config.cost < 150 ? "JWT" : "mTLS" },
      { label: "Cost", value: `$${config.cost}` }
    ];
    case "cloudfront": return [{ label: "Cache Hit", value: `${config.ram * 5}%` }, { label: "Cost", value: `$${config.cost}` }];
    default: return [{ label: "RAM", value: config.ram }, { label: "Cost", value: `$${config.cost}` }];
  }
}

function toClassName(parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export const InfraNodeCard = memo(function InfraNodeCard({
  id,
  data,
  selected,
  icon: Icon,
  nodeType
}: InfraNodeCardProps) {
  const runtimeData = data as RuntimeInfraNodeData;

  const handleOpenPanel = (): void => {
    runtimeData.onOpenConfig?.(id);
  };

  const handleHighlight = (): void => {
    runtimeData.onHighlightNode?.(id);
  };

  const metrics = deriveCapacityMetrics(runtimeData.config);
  const reliability = runtimeData.reliability ?? metrics.reliability;
  const isUnhealthy = reliability < 70;
  const isWarning = reliability >= 70 && reliability < 90;

  const ringColor = isUnhealthy
    ? "ring-2 ring-rose-500/70"
    : isWarning
      ? "ring-1 ring-amber-400/60"
      : "ring-1 ring-emerald-400/50";

  const primaryMetric = resolvePrimaryMetric(nodeType, runtimeData.config);
  const secondaryChips = resolveSecondaryChips(nodeType, runtimeData.config);

  return (
    <motion.div
      layout
      initial={{ opacity: 0.7, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.985 }}
      transition={{ duration: 0.2 }}
      role="button"
      tabIndex={0}
      aria-label={`${data.label} infrastructure node`}
      onDoubleClick={handleOpenPanel}
      onClick={handleHighlight}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          handleOpenPanel();
        }
      }}
      className={toClassName([
        "min-w-44 rounded-xl border bg-card/90 p-3 text-card-foreground shadow-lg",
        "backdrop-blur-sm",
        CATEGORY_ACCENT_MAP[nodeType],
        selected || runtimeData.highlighted ? "ring-2 ring-sky-400/70 border-sky-300/70" : isUnhealthy ? "border-rose-500/60 animate-pulse" : "border-border"
      ])}
    >
      <Handle type="target" position={Position.Left} className={`!h-3 !w-3 !border-slate-300 ${HANDLE_COLOR_MAP[nodeType]}`} />
      <Handle type="source" position={Position.Right} className={`!h-3 !w-3 !border-slate-300 ${HANDLE_COLOR_MAP[nodeType]}`} />

      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${
              runtimeData.connectedEdgeCount === 0
                ? "animate-pulse bg-amber-400"
                : "bg-emerald-400"
            }`}
            aria-label={runtimeData.connectedEdgeCount === 0 ? "Unconnected" : "Connected"}
          />
          <h3 className="text-sm font-semibold leading-tight">{runtimeData.label}</h3>
        </div>
        <div className={toClassName(["grid h-7 w-7 shrink-0 place-items-center rounded-lg", ringColor])}>
          <Icon className="h-4 w-4 text-slate-200" aria-hidden="true" />
        </div>
      </div>

      <p className="mt-2 text-xs text-muted-foreground">{runtimeData.description}</p>

      <div className="mt-3 space-y-2">
        <div className="rounded-md bg-muted/80 px-3 py-2 text-center">
          <div className="text-xl font-semibold text-foreground">{primaryMetric.value}</div>
          <div className="text-[11px] text-muted-foreground">{primaryMetric.label}</div>
        </div>
        <div className="grid grid-cols-2 gap-1.5 text-[11px]">
          {secondaryChips.map((chip, idx) => (
            <div key={idx} className="rounded-md bg-muted/80 px-2 py-1 text-center">
              <div className="font-semibold">{chip.value}</div>
              <div className="text-muted-foreground">{chip.label}</div>
            </div>
          ))}
        </div>
      </div>

      {runtimeData.variantOptions && runtimeData.variantOptions.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {runtimeData.variantOptions.map((variant) => (
            <button
              key={variant.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                runtimeData.onApplyVariant?.(id, variant.config);
              }}
              className="rounded px-2 py-0.5 text-[10px] font-medium bg-muted/60 text-muted-foreground hover:bg-accent border border-border transition-colors"
            >
              {variant.label}
            </button>
          ))}
        </div>
      )}
    </motion.div>
  );
});
