import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { CategoryTile } from "../components/CategoryTile";
import { CATEGORIES } from "../constants/categories";
import { COLORS } from "../constants/colors";

export const S7_CategoryGrid: React.FC = () => {
  const frame = useCurrentFrame();

  const headerOpacity = interpolate(frame, [0, 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ padding: "36px 80px" }}>
      <div style={{ opacity: headerOpacity, textAlign: "center", marginBottom: 28 }}>
        <div
          style={{
            fontSize: 11,
            color: COLORS.muted,
            letterSpacing: "0.12em",
            fontWeight: 600,
            textTransform: "uppercase",
            fontFamily: "ui-sans-serif, system-ui, sans-serif",
            marginBottom: 8,
          }}
        >
          15+ Learning Domains
        </div>
        <div
          style={{
            fontSize: 34,
            fontWeight: 800,
            fontFamily: "ui-sans-serif, system-ui, sans-serif",
            color: COLORS.foreground,
            letterSpacing: "-0.02em",
          }}
        >
          From cloud basics to{" "}
          <span
            style={{
              background: `linear-gradient(135deg, ${COLORS.cyan}, ${COLORS.indigo})`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            production MLOps.
          </span>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 14,
          justifyContent: "center",
          alignContent: "flex-start",
        }}
      >
        {CATEGORIES.map((cat, i) => (
          <CategoryTile
            key={i}
            label={cat.label}
            icon={cat.icon}
            color={cat.color}
            frame={frame}
            entryFrame={i * 4}
          />
        ))}
      </div>
    </AbsoluteFill>
  );
};
