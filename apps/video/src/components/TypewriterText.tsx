import React from "react";
import { interpolate } from "remotion";

interface Props {
  text: string;
  frame: number;
  startFrame: number;
  duration: number;
  style?: React.CSSProperties;
}

export const TypewriterText: React.FC<Props> = ({
  text,
  frame,
  startFrame,
  duration,
  style,
}) => {
  const localFrame = frame - startFrame;
  const charsToShow = Math.floor(
    interpolate(localFrame, [0, duration], [0, text.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  return (
    <span style={style}>
      {text.slice(0, charsToShow)}
      {charsToShow < text.length && (
        <span style={{ opacity: Math.floor(localFrame / 8) % 2 === 0 ? 1 : 0 }}>|</span>
      )}
    </span>
  );
};
