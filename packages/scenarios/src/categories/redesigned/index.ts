import { redesignedCloudScenarios } from "./cloud";
import { redesignedCicdScenarios } from "./cicd";
import { redesignedSecurityScenarios } from "./security";
import { redesignedNetworkingScenarios } from "./networking";
import { redesignedPlatformScenarios } from "./platform";
import { redesignedMlopsScenarios } from "./mlops";

export const redesignedScenarios = [
  ...redesignedCloudScenarios,
  ...redesignedCicdScenarios,
  ...redesignedSecurityScenarios,
  ...redesignedNetworkingScenarios,
  ...redesignedPlatformScenarios,
  ...redesignedMlopsScenarios
];
