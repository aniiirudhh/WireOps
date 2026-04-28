export { cloudBeginnerScenarios } from "./cloud-beginner";
export { cloudIntermediateScenarios } from "./cloud-intermediate";
export { cloudAdvancedScenarios } from "./cloud-advanced";

import { cloudBeginnerScenarios } from "./cloud-beginner";
import { cloudIntermediateScenarios } from "./cloud-intermediate";
import { cloudAdvancedScenarios } from "./cloud-advanced";

export const cloudScenarios = [
  ...cloudBeginnerScenarios,
  ...cloudIntermediateScenarios,
  ...cloudAdvancedScenarios
];
