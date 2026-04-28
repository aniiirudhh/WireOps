import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { WireOpsLogo } from "../components/WireOpsLogo";
import { COLORS } from "../constants/colors";

export const S8_CTA: React.FC = () => {
  const frame = useCurrentFrame();

  const logoOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const textOpacity = interpolate(frame, [20, 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ctaOpacity = interpolate(frame, [35, 55], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const glowPulse = interpolate(Math.sin(frame / 20), [-1, 1], [0.4, 1]);

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 24,
      }}
    >
      <div
        style={{
          position: "absolute",
          width: 600,
          height: 600,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${COLORS.cyan}${Math.round(glowPulse * 15).toString(16).padStart(2, "0")} 0%, transparent 70%)`,
          pointerEvents: "none",
        }}
      />

      <div style={{ opacity: logoOpacity }}>
        <WireOpsLogo size="lg" animate={false} />
      </div>

      <div
        style={{
          opacity: textOpacity,
          textAlign: "center",
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
        }}
      >
        <div
          style={{
            fontSize: 20,
            color: COLORS.muted,
            fontWeight: 500,
            letterSpacing: "-0.01em",
          }}
        >
          Hands-on cloud training. No sign-up required.
        </div>
      </div>

      <div
        style={{
          opacity: ctaOpacity,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
        }}
      >
        <div
          style={{
            background: `linear-gradient(135deg, ${COLORS.cyan}20, ${COLORS.indigo}20)`,
            border: `1px solid ${COLORS.cyan}40`,
            borderRadius: 12,
            padding: "14px 36px",
            boxShadow: `0 0 30px ${COLORS.cyan}30`,
          }}
        >
          <span
            style={{
              fontSize: 22,
              fontWeight: 700,
              fontFamily: "ui-monospace, Menlo, monospace",
              background: `linear-gradient(90deg, ${COLORS.cyan}, ${COLORS.indigo})`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              letterSpacing: "0.02em",
            }}
          >
            wireops.pages.dev
          </span>
        </div>

        <div
          style={{
            fontSize: 14,
            color: COLORS.muted,
            fontFamily: "ui-sans-serif, system-ui, sans-serif",
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            fontWeight: 600,
          }}
        >
          Start for free — no account needed
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 32,
          fontSize: 11,
          color: COLORS.muted,
          fontFamily: "ui-monospace, monospace",
          opacity: textOpacity * 0.6,
          letterSpacing: "0.06em",
        }}
      >
        Cloud · DevOps · K8s · MLOps · Security
      </div>
    </AbsoluteFill>
  );
};
