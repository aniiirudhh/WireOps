import type { SpringConfig } from "remotion";

export const springConfig = {
  gentle: { damping: 20, mass: 1, stiffness: 80 } satisfies Partial<SpringConfig>,
  snappy: { damping: 14, mass: 0.8, stiffness: 200 } satisfies Partial<SpringConfig>,
  bounce: { damping: 8, mass: 1, stiffness: 150 } satisfies Partial<SpringConfig>,
  slow: { damping: 30, mass: 1.5, stiffness: 60 } satisfies Partial<SpringConfig>,
};
