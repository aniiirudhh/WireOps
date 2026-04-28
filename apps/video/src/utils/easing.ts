import { Easing } from "remotion";

export const easings = {
  cinematic: Easing.bezier(0.25, 0.46, 0.45, 0.94),
  sharp: Easing.bezier(0.4, 0, 0.6, 1),
  decelerate: Easing.bezier(0, 0, 0.2, 1),
  accelerate: Easing.bezier(0.4, 0, 1, 1),
};
