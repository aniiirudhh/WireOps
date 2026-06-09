import { memo } from "react";

/**
 * Atmospheric background from the WireOps design bundle:
 * radial cyan/purple glow + masked grid + faint wire paths + noise.
 * Purely decorative, pointer-events: none. Styled in wireops-design.css.
 */
export const AmbientBg = memo(function AmbientBg() {
  return (
    <div className="bg-stage" aria-hidden="true">
      <div className="bg-grid" />
      <svg className="bg-wires" viewBox="0 0 1440 900" preserveAspectRatio="none">
        <defs>
          <linearGradient id="wo-wg" x1="0" x2="1">
            <stop offset="0" stopColor="#4FC3E0" stopOpacity="0" />
            <stop offset="0.5" stopColor="#4FC3E0" stopOpacity="0.6" />
            <stop offset="1" stopColor="#A47DE8" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M-50 180 C 300 120, 600 300, 900 200 S 1500 160, 1500 180" stroke="url(#wo-wg)" strokeWidth="1" fill="none" />
        <path d="M-50 720 C 350 600, 700 780, 1000 700 S 1500 740, 1500 720" stroke="url(#wo-wg)" strokeWidth="1" fill="none" />
        <path d="M-50 440 C 250 380, 650 520, 950 460 S 1500 420, 1500 440" stroke="url(#wo-wg)" strokeWidth="1" fill="none" opacity="0.5" />
      </svg>
      <div className="bg-noise" />
    </div>
  );
});
