import React from "react";
import { interpolate } from "remotion";
import { COLORS } from "../constants/colors";
import { easings } from "../utils/easing";

interface Props {
  label: string;
  icon: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  frame: number;
  startFrame: number;
  duration?: number;
  color?: string;
}

export const DragCard: React.FC<Props> = ({
  label,
  icon,
  startX,
  startY,
  endX,
  endY,
  frame,
  startFrame,
  duration = 30,
  color = COLORS.cyan,
}) => {
  const localFrame = frame - startFrame;

  if (localFrame < -15) return null;

  const progress = interpolate(localFrame, [0, duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easings.decelerate,
  });

  const opacity = interpolate(localFrame, [-10, 0], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const x = startX + (endX - startX) * progress;
  const y = startY + (endY - startY) * progress;
  const rotation = interpolate(progress, [0, 0.5, 1], [0, -6, 0]);
  const scale = interpolate(progress, [0, 0.3, 0.7, 1], [1, 1.08, 1.08, 1]);

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `rotate(${rotation}deg) scale(${scale})`,
        opacity,
        background: `linear-gradient(135deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.02) 100%)`,
        border: `1px solid ${color}40`,
        borderRadius: 10,
        padding: "10px 16px",
        display: "flex",
        alignItems: "center",
        gap: 10,
        boxShadow: `0 8px 24px rgba(0,0,0,0.4), 0 0 12px ${color}20`,
        cursor: "grab",
        minWidth: 160,
      }}
    >
      <span style={{ fontSize: 20 }}>{icon}</span>
      <span
        style={{
          fontSize: 13,
          fontWeight: 600,
          color: COLORS.foreground,
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
          letterSpacing: "-0.01em",
        }}
      >
        {label}
      </span>
    </div>
  );
};
