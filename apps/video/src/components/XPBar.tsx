import React from "react";
import { interpolate } from "remotion";
import { COLORS } from "../constants/colors";
import { easings } from "../utils/easing";

interface Props {
  frame: number;
  startFrame: number;
  fromXP: number;
  toXP: number;
  maxXP: number;
  label?: string;
}

export const XPBar: React.FC<Props> = ({
  frame,
  startFrame,
  fromXP,
  toXP,
  maxXP,
  label = "XP",
}) => {
  const localFrame = frame - startFrame;
  const currentXP = interpolate(localFrame, [0, 60], [fromXP, toXP], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easings.decelerate,
  });

  const pct = currentXP / maxXP;
  const opacity = interpolate(localFrame, [0, 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ opacity, width: "100%" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 8,
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
        }}
      >
        <span style={{ fontSize: 12, color: COLORS.muted, fontWeight: 500, letterSpacing: "0.05em" }}>
          {label}
        </span>
        <span
          style={{
            fontSize: 13,
            color: COLORS.cyan,
            fontWeight: 700,
            fontFamily: "ui-monospace, monospace",
          }}
        >
          {Math.round(currentXP).toLocaleString()} / {maxXP.toLocaleString()}
        </span>
      </div>
      <div
        style={{
          height: 10,
          background: "rgba(255,255,255,0.05)",
          borderRadius: 999,
          overflow: "hidden",
          border: `1px solid rgba(255,255,255,0.06)`,
        }}
      >
        <div
          style={{
            width: `${pct * 100}%`,
            height: "100%",
            background: `linear-gradient(90deg, ${COLORS.indigo}, ${COLORS.cyan})`,
            borderRadius: 999,
            boxShadow: `0 0 12px ${COLORS.cyan}80`,
            transition: "width 0.05s",
          }}
        />
      </div>
    </div>
  );
};
