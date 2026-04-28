import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { DragCard } from "../components/DragCard";
import { DropZone } from "../components/DropZone";
import { COLORS } from "../constants/colors";

const DRAG_ITEMS = [
  {
    label: "Lambda",
    icon: "λ",
    startX: 480,
    startY: 220,
    endX: 140,
    endY: 330,
    startFrame: 20,
    color: COLORS.amber,
    zone: "Serverless",
  },
  {
    label: "S3 Bucket",
    icon: "🪣",
    startX: 680,
    startY: 260,
    endX: 380,
    endY: 330,
    startFrame: 40,
    color: COLORS.cyan,
    zone: "Storage",
  },
  {
    label: "EC2 Instance",
    icon: "🖥️",
    startX: 560,
    startY: 190,
    endX: 620,
    endY: 330,
    startFrame: 60,
    color: "#22C55E",
    zone: "Compute",
  },
];

const DROP_ZONES = [
  { label: "Serverless", icon: "λ", x: 140, y: 330, color: COLORS.amber, arrivalFrame: 50 },
  { label: "Storage", icon: "🪣", x: 380, y: 330, color: COLORS.cyan, arrivalFrame: 70 },
  { label: "Compute", icon: "🖥️", x: 620, y: 330, color: "#22C55E", arrivalFrame: 90 },
];

export const S5_DragAndDrop: React.FC = () => {
  const frame = useCurrentFrame();

  const headerOpacity = interpolate(frame, [0, 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ padding: "40px 80px" }}>
      <div style={{ opacity: headerOpacity, textAlign: "center", marginBottom: 32 }}>
        <div
          style={{
            fontSize: 11,
            color: "#22C55E",
            letterSpacing: "0.12em",
            fontWeight: 600,
            textTransform: "uppercase",
            fontFamily: "ui-sans-serif, system-ui, sans-serif",
            marginBottom: 8,
          }}
        >
          Modality 03 — Drag & Drop
        </div>
        <div
          style={{
            fontSize: 36,
            fontWeight: 800,
            fontFamily: "ui-sans-serif, system-ui, sans-serif",
            color: COLORS.foreground,
            letterSpacing: "-0.02em",
          }}
        >
          Classify. Organise. Understand.
        </div>
      </div>

      <div style={{ position: "relative", flex: 1, height: 500 }}>
        {DROP_ZONES.map((zone, i) => (
          <DropZone key={i} {...zone} frame={frame} />
        ))}
        {DRAG_ITEMS.map((item, i) => (
          <DragCard key={i} {...item} frame={frame} duration={25} />
        ))}
      </div>
    </AbsoluteFill>
  );
};
