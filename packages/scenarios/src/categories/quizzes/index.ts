import { cloudQuizScenarios } from "./cloud";
import { networkingQuizScenarios } from "./networking";
import { dockerK8sQuizScenarios } from "./docker-k8s";
import { securityQuizScenarios } from "./security";
import { cicdQuizScenarios } from "./cicd";
import { mlopsQuizScenarios } from "./mlops";
import { platformQuizScenarios } from "./platform";

export const quizScenarios = [
  ...cloudQuizScenarios,
  ...networkingQuizScenarios,
  ...dockerK8sQuizScenarios,
  ...securityQuizScenarios,
  ...cicdQuizScenarios,
  ...mlopsQuizScenarios,
  ...platformQuizScenarios
];
