import React from "react";
import { useVideoConfig, spring, interpolate } from "remotion";
import { COLORS } from "../constants/colors";
import { springConfig } from "../utils/springConfig";

interface Props {
  level: number;
  frame: number;
  triggerFrame: number;
}

export const LevelBadge: React.FC<Props> = ({ level, frame, triggerFrame }) => {
  const { fps } = useVideoConfig();
  const localFrame = frame - triggerFrame;

  const scale = spring({
    frame: localFrame,
    fps,
    config: springConfig.bounce,
    durationInFrames: 40,
  });

  const opacity = interpolate(localFrame, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (localFrame < 0) return null;

  return (
    <div
      style={{
        opacity,
        transform: `scale(${scale})`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: 100,
        height: 100,
        borderRadius: "50%",
        background: `radial-gradient(circle at 35% 35%, ${COLORS.cyan}40, ${COLORS.indigo}60)`,
        border: `3px solid ${COLORS.cyan}`,
        boxShadow: `0 0 30px ${COLORS.cyan}60, 0 0 60px ${COLORS.cyan}20, inset 0 0 20px rgba(255,255,255,0.05)`,
        fontFamily: "ui-sans-serif, system-ui, sans-serif",
      }}
    >
      <div style={{ fontSize: 10, color: COLORS.cyan, fontWeight: 700, letterSpacing: "0.12em" }}>
        LEVEL
      </div>
      <div
        style={{
          fontSize: 36,
          fontWeight: 800,
          color: COLORS.foreground,
          lineHeight: 1,
          filter: `drop-shadow(0 0 8px ${COLORS.cyan})`,
        }}
      >
        {level}
      </div>
    </div>
  );
};
