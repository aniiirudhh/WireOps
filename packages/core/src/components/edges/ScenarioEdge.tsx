import { memo } from "react";
import type { EdgeProps } from "@xyflow/react";
import { BaseEdge, getSmoothStepPath } from "@xyflow/react";
import type { InfraNodeType } from "../../types/simulation";

type EdgeRole = "primary-flow" | "monitoring" | "storage" | "control";

function inferEdgeRole(sourceType: string | undefined, targetType: string | undefined): EdgeRole {
  if (targetType === "monitor") return "monitoring";
  if (targetType === "rds" || targetType === "s3" || targetType === "redis") return "storage";
  if (sourceType === "lb" && targetType === "ec2") return "control";
  if (sourceType === "apigateway" && targetType === "lambda") return "control";
  return "primary-flow";
}

const ROLE_STYLES: Record<EdgeRole, { color: string; strokeWidth: number; dashArray: string; animDuration: number }> = {
  "primary-flow": { color: "#38bdf8", strokeWidth: 2, dashArray: "", animDuration: 1.5 },
  "monitoring": { color: "#fb7185", strokeWidth: 1.5, dashArray: "6 4", animDuration: 3 },
  "storage": { color: "#a78bfa", strokeWidth: 1.5, dashArray: "3 3", animDuration: 0 },
  "control": { color: "#c084fc", strokeWidth: 2.5, dashArray: "", animDuration: 0.8 }
};

export const ScenarioEdge = memo(function ScenarioEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data
}: EdgeProps) {
  const typedData = data as Record<string, unknown> | undefined;
  const sourceType = typedData?.sourceType as string | undefined;
  const targetType = typedData?.targetType as string | undefined;
  const role = inferEdgeRole(sourceType, targetType);
  const style = ROLE_STYLES[role];

  const [edgePath] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition
  });

  const hasAnimation = style.animDuration > 0;

  return (
    <BaseEdge
      id={id}
      path={edgePath}
      style={{
        stroke: style.color,
        strokeWidth: style.strokeWidth,
        strokeDasharray: style.dashArray
      }}
    >
      {hasAnimation && (
        <svg
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            width: "100%",
            height: "100%"
          }}
        >
          <defs>
            <style>{`
              @keyframes flow-${id} {
                to {
                  stroke-dashoffset: ${style.dashArray ? style.dashArray.split(" ")[0] : "0"};
                }
              }
              #edge-${id}-animate {
                animation: flow-${id} ${style.animDuration}s linear infinite;
                stroke-dasharray: ${style.dashArray || "none"};
                stroke-dashoffset: 0;
              }
            `}</style>
          </defs>
          <path
            id={`edge-${id}-animate`}
            d={edgePath}
            fill="none"
            stroke={style.color}
            strokeWidth={style.strokeWidth}
          />
        </svg>
      )}
    </BaseEdge>
  );
});
