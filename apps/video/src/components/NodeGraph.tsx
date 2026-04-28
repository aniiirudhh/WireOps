import React from "react";
import { useCurrentFrame } from "remotion";
import { NodeCard } from "./NodeCard";
import { AnimatedEdge } from "./AnimatedEdge";
import { COLORS } from "../constants/colors";

const NODES = [
  { label: "VPC", sublabel: "10.0.0.0/16", icon: "🔷", x: 480, y: 180, color: COLORS.indigo },
  { label: "Load Balancer", sublabel: "ALB", icon: "⚖️", x: 480, y: 320, color: COLORS.cyan },
  { label: "EC2", sublabel: "t3.medium", icon: "🖥️", x: 320, y: 460, color: "#22C55E" },
  { label: "EC2", sublabel: "t3.medium", icon: "🖥️", x: 480, y: 460, color: "#22C55E" },
  { label: "EC2", sublabel: "t3.medium", icon: "🖥️", x: 640, y: 460, color: "#22C55E" },
  { label: "RDS", sublabel: "PostgreSQL", icon: "🗄️", x: 480, y: 600, color: COLORS.amber },
];

const EDGES = [
  { x1: 480, y1: 212, x2: 480, y2: 288, startFrame: 15, color: COLORS.cyan },
  { x1: 440, y1: 352, x2: 340, y2: 428, startFrame: 35, color: COLORS.cyan },
  { x1: 480, y1: 352, x2: 480, y2: 428, startFrame: 40, color: COLORS.cyan },
  { x1: 520, y1: 352, x2: 620, y2: 428, startFrame: 45, color: COLORS.cyan },
  { x1: 320, y1: 492, x2: 440, y2: 568, startFrame: 70, color: COLORS.indigo },
  { x1: 480, y1: 492, x2: 480, y2: 568, startFrame: 75, color: COLORS.indigo },
  { x1: 640, y1: 492, x2: 520, y2: 568, startFrame: 80, color: COLORS.indigo },
];

export const NodeGraph: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <svg width={960} height={780} style={{ position: "absolute", top: 0, left: 0 }}>
        {EDGES.map((edge, i) => (
          <AnimatedEdge key={i} {...edge} frame={frame} duration={25} />
        ))}
        {NODES.map((node, i) => (
          <NodeCard key={i} {...node} entryFrame={i * 12} />
        ))}
      </svg>

      <div
        style={{
          position: "absolute",
          top: 16,
          left: 16,
          fontSize: 11,
          fontFamily: "ui-monospace, monospace",
          color: COLORS.cyan,
          opacity: 0.7,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
        }}
      >
        Canvas — Wire your infrastructure
      </div>
    </div>
  );
};
