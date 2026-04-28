import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { GlassmorphicPanel } from "../components/GlassmorphicPanel";
import { WireOpsLogo } from "../components/WireOpsLogo";
import { COLORS } from "../constants/colors";
import { springConfig } from "../utils/springConfig";

const SCENARIO_ITEMS = [
  { label: "Design a VPC Architecture", category: "Cloud", status: "active", color: COLORS.cyan },
  { label: "Configure Auto Scaling", category: "DevOps", status: "completed", color: "#22C55E" },
  { label: "Deploy K8s Cluster", category: "K8s", status: "locked", color: COLORS.muted },
  { label: "Set Up CI/CD Pipeline", category: "CI/CD", status: "locked", color: COLORS.muted },
];

export const S2_PlatformHero: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const slideIn = spring({ frame, fps, config: springConfig.gentle, durationInFrames: 50 });
  const translateX = interpolate(slideIn, [0, 1], [200, 0]);
  const opacity = interpolate(frame, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 60,
        padding: "0 80px",
      }}
    >
      <div style={{ flex: 1, opacity }}>
        <div style={{ marginBottom: 8, fontSize: 12, color: COLORS.cyan, fontWeight: 600, letterSpacing: "0.1em", fontFamily: "ui-sans-serif, system-ui, sans-serif" }}>
          INTERACTIVE LEARNING PLATFORM
        </div>
        <div
          style={{
            fontSize: 52,
            fontWeight: 800,
            fontFamily: "ui-sans-serif, system-ui, sans-serif",
            color: COLORS.foreground,
            lineHeight: 1.1,
            letterSpacing: "-0.03em",
            marginBottom: 20,
          }}
        >
          Cloud skills that{" "}
          <span
            style={{
              background: `linear-gradient(135deg, ${COLORS.cyan}, ${COLORS.indigo})`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            actually stick.
          </span>
        </div>
        <div
          style={{
            fontSize: 17,
            color: COLORS.muted,
            fontFamily: "ui-sans-serif, system-ui, sans-serif",
            lineHeight: 1.6,
            maxWidth: 440,
          }}
        >
          Hands-on scenarios. Real infrastructure decisions. Instant feedback — no VMs required.
        </div>
      </div>

      <div style={{ transform: `translateX(${translateX}px)`, opacity }}>
        <GlassmorphicPanel width={460} height={380} style={{ padding: 24 }}>
          <div style={{ marginBottom: 16 }}>
            <WireOpsLogo size="sm" animate={false} />
          </div>
          <div style={{ fontSize: 11, color: COLORS.muted, fontWeight: 600, letterSpacing: "0.08em", marginBottom: 12, fontFamily: "ui-sans-serif, system-ui, sans-serif" }}>
            SCENARIOS
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {SCENARIO_ITEMS.map((item, i) => {
              const itemOpacity = interpolate(frame, [20 + i * 10, 35 + i * 10], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              return (
                <div
                  key={i}
                  style={{
                    opacity: itemOpacity,
                    background:
                      item.status === "active"
                        ? `linear-gradient(90deg, ${COLORS.cyan}10, transparent)`
                        : "rgba(255,255,255,0.02)",
                    border: `1px solid ${item.status === "active" ? COLORS.cyan + "40" : COLORS.border}`,
                    borderRadius: 10,
                    padding: "12px 16px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 600,
                        color: item.status === "locked" ? COLORS.muted : COLORS.foreground,
                        fontFamily: "ui-sans-serif, system-ui, sans-serif",
                        letterSpacing: "-0.01em",
                      }}
                    >
                      {item.label}
                    </div>
                    <div style={{ fontSize: 11, color: item.color, fontWeight: 500, marginTop: 2 }}>
                      {item.category}
                    </div>
                  </div>
                  <div
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      background: item.color,
                      boxShadow: item.status === "active" ? `0 0 8px ${item.color}` : "none",
                    }}
                  />
                </div>
              );
            })}
          </div>
        </GlassmorphicPanel>
      </div>
    </AbsoluteFill>
  );
};
