import React from "react";
import { interpolate } from "remotion";
import { COLORS } from "../constants/colors";

interface Props {
  label: string;
  icon: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
  frame: number;
  arrivalFrame: number;
  color?: string;
}

export const DropZone: React.FC<Props> = ({
  label,
  icon,
  x,
  y,
  width = 180,
  height = 90,
  frame,
  arrivalFrame,
  color = COLORS.cyan,
}) => {
  const flashProgress = interpolate(frame, [arrivalFrame, arrivalFrame + 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const flashOpacity = flashProgress < 0.5
    ? flashProgress * 2
    : (1 - flashProgress) * 2;

  const isArrived = frame >= arrivalFrame;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        height,
        borderRadius: 12,
        border: `2px dashed ${isArrived ? COLORS.green : color}40`,
        background: isArrived
          ? `rgba(34,197,94,${0.05 + flashOpacity * 0.1})`
          : "rgba(255,255,255,0.02)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        transition: "background 0.2s",
      }}
    >
      {isArrived && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 12,
            background: `rgba(34,197,94,${flashOpacity * 0.2})`,
            boxShadow: `0 0 20px rgba(34,197,94,${flashOpacity * 0.6})`,
          }}
        />
      )}
      <span style={{ fontSize: 22 }}>{icon}</span>
      <span
        style={{
          fontSize: 11,
          fontWeight: 600,
          color: isArrived ? COLORS.green : COLORS.muted,
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
          letterSpacing: "0.03em",
          textTransform: "uppercase",
        }}
      >
        {label}
      </span>
      {isArrived && (
        <div
          style={{
            position: "absolute",
            top: -8,
            right: -8,
            width: 20,
            height: 20,
            borderRadius: "50%",
            background: COLORS.green,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 10,
            color: "#000",
            fontWeight: 800,
          }}
        >
          ✓
        </div>
      )}
    </div>
  );
};
