import type { ScenarioCategory, ScenarioCard } from "../types";
import { registerScenarios } from "@wireops/core";
import { cloudScenarios } from "./cloud";
import { dockerK8sScenarios } from "./docker-k8s";
import { demoScenarios } from "./demo";
import { mlopsScenarios } from "./mlops";
import { networkingScenarios } from "./networking";
import { cicdScenarios } from "./cicd";
import { securityScenarios } from "./security";
import { platformEngineeringScenarios } from "./platform-engineering";
import {
  challengeScenarios,
  cloudExtraChallengeScenarios,
  cicdChallengeScenarios,
  securityChallengeScenarios
} from "./challenges";
import { cloudChallengeScenarios } from "./cloud/challenges";
import { dockerK8sChallengeScenarios } from "./docker-k8s/challenges";
import { quizScenarios } from "./quizzes";
import { redesignedScenarios } from "./redesigned";

// IDs of the new redesigned scenarios — these are visible in the picker
const REDESIGNED_IDS = new Set(redesignedScenarios.map((s) => s.id));

// Helper to hide old canvas scenarios that have been superseded by redesigned ones
function withHiddenLegacy(scenarios: ScenarioCard[]): ScenarioCard[] {
  return scenarios.map((s) =>
    s.modality === "canvas" || !s.modality
      ? REDESIGNED_IDS.has(s.id) ? { ...s, hidden: true } : s
      : s
  );
}

export const scenarioCategories: ScenarioCategory[] = [
  {
    id: "cloud",
    label: "Cloud",
    icon: "Cloud",
    scenarios: [
      ...redesignedScenarios.filter((s) => s.category === "cloud"),
      ...withHiddenLegacy([...cloudScenarios, ...quizScenarios.filter((s) => s.category === "cloud")]),
      ...cloudChallengeScenarios,
      ...cloudExtraChallengeScenarios
    ]
  },
  {
    id: "mlops",
    label: "AI/ML & MLOps",
    icon: "BrainCircuit",
    scenarios: [
      ...redesignedScenarios.filter((s) => s.category === "mlops"),
      ...withHiddenLegacy([...mlopsScenarios, ...quizScenarios.filter((s) => s.category === "mlops")])
    ]
  },
  {
    id: "docker-k8s",
    label: "Docker & K8s",
    icon: "Boxes",
    scenarios: [
      ...withHiddenLegacy([...dockerK8sScenarios, ...quizScenarios.filter((s) => s.category === "docker-k8s")]),
      ...dockerK8sChallengeScenarios
    ]
  },
  {
    id: "networking",
    label: "Networking",
    icon: "Network",
    scenarios: [
      ...redesignedScenarios.filter((s) => s.category === "networking"),
      ...withHiddenLegacy([...networkingScenarios, ...quizScenarios.filter((s) => s.category === "networking")])
    ]
  },
  {
    id: "cicd",
    label: "CI/CD",
    icon: "GitBranch",
    scenarios: [
      ...redesignedScenarios.filter((s) => s.category === "cicd"),
      ...withHiddenLegacy([...cicdScenarios, ...quizScenarios.filter((s) => s.category === "cicd")]),
      ...cicdChallengeScenarios
    ]
  },
  {
    id: "security",
    label: "Security",
    icon: "Shield",
    scenarios: [
      ...redesignedScenarios.filter((s) => s.category === "security"),
      ...withHiddenLegacy([...securityScenarios, ...quizScenarios.filter((s) => s.category === "security")]),
      ...securityChallengeScenarios
    ]
  },
  {
    id: "platform-engineering",
    label: "Platform Engineering",
    icon: "Layers",
    scenarios: [
      ...redesignedScenarios.filter((s) => s.category === "platform-engineering"),
      ...withHiddenLegacy([...platformEngineeringScenarios, ...quizScenarios.filter((s) => s.category === "platform-engineering")])
    ]
  },
  {
    id: "challenges",
    label: "Learning Challenges",
    icon: "Zap",
    scenarios: challengeScenarios
  }
];

// allScenarios includes the demo scenario so App.tsx can find it via SCENARIOS.find()
// It is NOT in scenarioCategories, so it won't appear in the picker UI.
// Deduped by id: challenge scenarios appear in both their domain category
// and the "challenges" category (same object references, listed twice).
const seenIds = new Set<string>();
export const allScenarios: ScenarioCard[] = [
  ...demoScenarios,
  ...scenarioCategories.flatMap((category) => category.scenarios)
].filter((s) => {
  if (seenIds.has(s.id)) return false;
  seenIds.add(s.id);
  return true;
});

// Register all scenarios into the store catalog so the store no longer needs
// the inline legacy catalog. Called at module load time (once per page load).
registerScenarios(allScenarios);

export * from "./cloud";
export * from "./demo";
export * from "./mlops";
export * from "./docker-k8s";
export * from "./networking";
export * from "./cicd";
export * from "./security";
export * from "./platform-engineering";
export * from "./challenges";
export * from "./quizzes";
export * from "./redesigned";
