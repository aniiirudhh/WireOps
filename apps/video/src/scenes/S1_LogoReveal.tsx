import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { WireOpsLogo } from "../components/WireOpsLogo";
import { TypewriterText } from "../components/TypewriterText";
import { COLORS } from "../constants/colors";

export const S1_LogoReveal: React.FC = () => {
  const frame = useCurrentFrame();

  const taglineOpacity = interpolate(frame, [35, 50], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 28,
      }}
    >
      <WireOpsLogo size="lg" animate />

      <div style={{ opacity: taglineOpacity, textAlign: "center" }}>
        <TypewriterText
          text="Learn by doing. Build like a pro."
          frame={frame}
          startFrame={35}
          duration={45}
          style={{
            fontSize: 22,
            fontFamily: "ui-sans-serif, system-ui, sans-serif",
            fontWeight: 500,
            color: COLORS.muted,
            letterSpacing: "-0.01em",
          }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 1,
          background: `linear-gradient(90deg, transparent 0%, ${COLORS.cyan}40 50%, transparent 100%)`,
          opacity: interpolate(frame, [70, 90], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      />
    </AbsoluteFill>
  );
};
