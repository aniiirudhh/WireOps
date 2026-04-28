import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { SliderPanel } from "../components/SliderPanel";
import { COLORS } from "../constants/colors";

export const S4_SliderModality: React.FC = () => {
  const frame = useCurrentFrame();

  const opacity = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const translateY = interpolate(frame, [0, 20], [30, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 80,
        padding: "0 100px",
      }}
    >
      <div style={{ opacity, flex: 1 }}>
        <div
          style={{
            fontSize: 11,
            color: COLORS.indigo,
            letterSpacing: "0.12em",
            fontWeight: 600,
            textTransform: "uppercase",
            fontFamily: "ui-sans-serif, system-ui, sans-serif",
            marginBottom: 12,
          }}
        >
          Modality 02 — Slider
        </div>
        <div
          style={{
            fontSize: 42,
            fontWeight: 800,
            fontFamily: "ui-sans-serif, system-ui, sans-serif",
            color: COLORS.foreground,
            letterSpacing: "-0.02em",
            lineHeight: 1.1,
            marginBottom: 20,
          }}
        >
          Tune parameters.{" "}
          <span
            style={{
              background: `linear-gradient(135deg, ${COLORS.indigo}, ${COLORS.cyan})`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Balance tradeoffs.
          </span>
        </div>
        <div
          style={{
            fontSize: 16,
            color: COLORS.muted,
            fontFamily: "ui-sans-serif, system-ui, sans-serif",
            lineHeight: 1.6,
            maxWidth: 380,
          }}
        >
          Set real-world scaling boundaries. Find the sweet spot before your traffic spike hits.
        </div>
      </div>

      <div style={{ opacity, transform: `translateY(${translateY}px)` }}>
        <SliderPanel />
      </div>
    </AbsoluteFill>
  );
};
