import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { GlassmorphicPanel } from "../components/GlassmorphicPanel";
import { NodeGraph } from "../components/NodeGraph";
import { COLORS } from "../constants/colors";

export const S3_CanvasModality: React.FC = () => {
  const frame = useCurrentFrame();

  const panelOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const panelScale = interpolate(frame, [0, 25], [0.96, 1], {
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
        padding: "40px 80px",
        gap: 24,
      }}
    >
      <div style={{ opacity: panelOpacity, width: "100%", textAlign: "center" }}>
        <div
          style={{
            fontSize: 11,
            color: COLORS.cyan,
            letterSpacing: "0.12em",
            fontWeight: 600,
            textTransform: "uppercase",
            fontFamily: "ui-sans-serif, system-ui, sans-serif",
            marginBottom: 6,
          }}
        >
          Modality 01 — Canvas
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
          Wire your infrastructure together
        </div>
      </div>

      <div
        style={{
          opacity: panelOpacity,
          transform: `scale(${panelScale})`,
          width: "100%",
          flex: 1,
        }}
      >
        <GlassmorphicPanel width={960} height={520} style={{ overflow: "hidden" }}>
          <NodeGraph />
        </GlassmorphicPanel>
      </div>
    </AbsoluteFill>
  );
};
