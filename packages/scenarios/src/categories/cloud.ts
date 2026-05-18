export { cloudBeginnerScenarios } from "./cloud-beginner";
export { cloudIntermediateScenarios } from "./cloud-intermediate";
export { cloudAdvancedScenarios } from "./cloud-advanced";
export { cloudChallengeScenarios } from "./cloud/challenges";
export { cloudQuizScenarios } from "./cloud/quizzes";

import { cloudBeginnerScenarios } from "./cloud-beginner";
import { cloudIntermediateScenarios } from "./cloud-intermediate";
import { cloudAdvancedScenarios } from "./cloud-advanced";

// Keep both legacy and redesigned Cloud paths for now.
// Some topics intentionally exist twice until we make a later teaching-path decision.
export const cloudScenarios = [
  ...cloudBeginnerScenarios,
  ...cloudIntermediateScenarios,
  ...cloudAdvancedScenarios
];
