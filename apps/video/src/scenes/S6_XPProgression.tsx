import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { GlassmorphicPanel } from "../components/GlassmorphicPanel";
import { XPBar } from "../components/XPBar";
import { LevelBadge } from "../components/LevelBadge";
import { ParticleBurst } from "../components/ParticleBurst";
import { COLORS } from "../constants/colors";

export const S6_XPProgression: React.FC = () => {
  const frame = useCurrentFrame();

  const panelOpacity = interpolate(frame, [0, 15], [0, 1], {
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
        gap: 40,
      }}
    >
      <div style={{ opacity: panelOpacity, textAlign: "center" }}>
        <div
          style={{
            fontSize: 11,
            color: COLORS.amber,
            letterSpacing: "0.12em",
            fontWeight: 600,
            textTransform: "uppercase",
            fontFamily: "ui-sans-serif, system-ui, sans-serif",
            marginBottom: 8,
          }}
        >
          Gamified Progression
        </div>
        <div
          style={{
            fontSize: 38,
            fontWeight: 800,
            fontFamily: "ui-sans-serif, system-ui, sans-serif",
            color: COLORS.foreground,
            letterSpacing: "-0.02em",
          }}
        >
          Every scenario earns{" "}
          <span
            style={{
              background: `linear-gradient(135deg, ${COLORS.amber}, ${COLORS.cyan})`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            real XP.
          </span>
        </div>
      </div>

      <GlassmorphicPanel
        width={560}
        height={220}
        glowColor={COLORS.amber}
        style={{ padding: 36, opacity: panelOpacity }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
          <div style={{ position: "relative", flexShrink: 0 }}>
            <LevelBadge level={7} frame={frame} triggerFrame={60} />
            <ParticleBurst frame={frame} triggerFrame={60} count={16} />
          </div>

          <div style={{ flex: 1 }}>
            <div
              style={{
                fontSize: 13,
                color: COLORS.muted,
                fontFamily: "ui-sans-serif, system-ui, sans-serif",
                marginBottom: 6,
              }}
            >
              Scenario complete — VPC Architecture
            </div>
            <div
              style={{
                fontSize: 22,
                fontWeight: 700,
                color: COLORS.foreground,
                fontFamily: "ui-sans-serif, system-ui, sans-serif",
                marginBottom: 16,
              }}
            >
              +450 XP
            </div>
            <XPBar
              frame={frame}
              startFrame={15}
              fromXP={800}
              toXP={1250}
              maxXP={2000}
              label="Level 7 Progress"
            />
          </div>
        </div>
      </GlassmorphicPanel>
    </AbsoluteFill>
  );
};
