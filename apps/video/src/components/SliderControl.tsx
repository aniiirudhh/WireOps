import React from "react";
import { interpolate } from "remotion";
import { COLORS } from "../constants/colors";
import { easings } from "../utils/easing";

interface Props {
  label: string;
  unit: string;
  min: number;
  max: number;
  targetValue: number;
  frame: number;
  startFrame: number;
  color?: string;
}

export const SliderControl: React.FC<Props> = ({
  label,
  unit,
  min,
  max,
  targetValue,
  frame,
  startFrame,
  color = COLORS.cyan,
}) => {
  const localFrame = frame - startFrame;

  const currentValue = interpolate(
    localFrame,
    [0, 50],
    [min, targetValue],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: easings.cinematic,
    }
  );

  const pct = (currentValue - min) / (max - min);
  const opacity = interpolate(localFrame, [0, 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ opacity, marginBottom: 20 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 8,
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
        }}
      >
        <span style={{ fontSize: 13, color: COLORS.muted, fontWeight: 500 }}>{label}</span>
        <span
          style={{
            fontSize: 14,
            color,
            fontWeight: 700,
            fontFamily: "ui-monospace, monospace",
          }}
        >
          {Math.round(currentValue)}
          {unit}
        </span>
      </div>
      <div
        style={{
          height: 6,
          background: "rgba(255,255,255,0.06)",
          borderRadius: 999,
          position: "relative",
          overflow: "visible",
        }}
      >
        <div
          style={{
            width: `${pct * 100}%`,
            height: "100%",
            background: `linear-gradient(90deg, ${color}80, ${color})`,
            borderRadius: 999,
            boxShadow: `0 0 8px ${color}60`,
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: `${pct * 100}%`,
            transform: "translate(-50%, -50%)",
            width: 14,
            height: 14,
            borderRadius: "50%",
            background: color,
            boxShadow: `0 0 12px ${color}`,
            border: "2px solid rgba(255,255,255,0.3)",
          }}
        />
      </div>
    </div>
  );
};
