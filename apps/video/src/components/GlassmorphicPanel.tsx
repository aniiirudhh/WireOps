import React from "react";
import { COLORS } from "../constants/colors";

interface Props {
  width: number;
  height: number;
  children?: React.ReactNode;
  glowColor?: string;
  style?: React.CSSProperties;
}

export const GlassmorphicPanel: React.FC<Props> = ({
  width,
  height,
  children,
  glowColor = COLORS.cyan,
  style,
}) => {
  return (
    <div
      style={{
        width,
        height,
        background:
          "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)",
        border: `1px solid ${COLORS.border}`,
        borderRadius: 16,
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        boxShadow: `0 0 40px rgba(14,165,233,0.08), inset 0 1px 0 rgba(255,255,255,0.08)`,
        position: "relative",
        overflow: "hidden",
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 1,
          background: `linear-gradient(90deg, transparent, ${glowColor}40, transparent)`,
        }}
      />
      {children}
    </div>
  );
};
