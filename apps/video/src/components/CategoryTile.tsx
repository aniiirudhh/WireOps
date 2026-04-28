import React from "react";
import { useVideoConfig, spring, interpolate } from "remotion";
import { COLORS } from "../constants/colors";
import { springConfig } from "../utils/springConfig";

interface Props {
  label: string;
  icon: string;
  color: string;
  frame: number;
  entryFrame: number;
}

export const CategoryTile: React.FC<Props> = ({
  label,
  icon,
  color,
  frame,
  entryFrame,
}) => {
  const { fps } = useVideoConfig();
  const localFrame = frame - entryFrame;

  const scale = spring({
    frame: localFrame,
    fps,
    config: springConfig.snappy,
    durationInFrames: 25,
  });

  const translateY = interpolate(localFrame, [0, 25], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const opacity = interpolate(localFrame, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (localFrame < -5) return null;

  return (
    <div
      style={{
        opacity,
        transform: `scale(${scale}) translateY(${translateY}px)`,
        background: "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)",
        border: `1px solid ${color}30`,
        borderRadius: 12,
        padding: "16px 14px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
        boxShadow: `0 4px 16px rgba(0,0,0,0.3), 0 0 20px ${color}10`,
        minWidth: 130,
      }}
    >
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: 10,
          background: `${color}15`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 20,
          border: `1px solid ${color}30`,
        }}
      >
        {icon}
      </div>
      <span
        style={{
          fontSize: 11,
          fontWeight: 600,
          color: COLORS.foreground,
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
          textAlign: "center",
          lineHeight: 1.3,
          letterSpacing: "-0.01em",
        }}
      >
        {label}
      </span>
    </div>
  );
};
