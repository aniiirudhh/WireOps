import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import { logger } from "../lib/logger";
import { scenarioValidationResultSchema } from "../schemas/simulationSchemas";
import {
  _registerScenarioId
} from "../types/simulation";
import type {
  InfraNodeType,
  ObjectiveContext,
  ObjectiveResolverFn,
  ObjectiveResolverFnV2,
  ResolvedObjective,
  ScenarioDefinition,
  ScenarioId,
  ScenarioObjective,
  ScenarioSuccessCriteria,
  ScenarioValidationResult
} from "../types/simulation";

interface ScenarioRegistration {
  id: string;
  title: string;
  objectives: Array<{ id: string; label: string }> | string[];
  hints: Array<{ id: string; text: string }> | string[];
  successCriteria?: ScenarioSuccessCriteria;
  objectiveResolver?: ObjectiveResolverFn | ObjectiveResolverFnV2;
  hidden?: boolean;
  feedback?: Record<string, string>;
}

let _scenarioCatalog: Map<string, ScenarioDefinition> = new Map();
let _objectiveResolvers: Map<string, ObjectiveResolverFn> = new Map();
let _feedbackCatalog: Map<string, Record<string, string>> = new Map();

function normalizeObjectives(objectives: ScenarioRegistration["objectives"]): Array<{ id: string; label: string }> {
  return objectives.map((obj, i) => (typeof obj === "string" ? { id: `obj-${i}`, label: obj } : obj));
}

function normalizeHints(hints: ScenarioRegistration["hints"]): Array<{ id: string; text: string }> {
  return hints.map((hint, i) => (typeof hint === "string" ? { id: `hint-${i}`, text: hint } : hint));
}

function toObjectiveResolverFn(resolver: ObjectiveResolverFn | ObjectiveResolverFnV2): ObjectiveResolverFn {
  return (ctx: ObjectiveContext): Record<string, boolean> => {
    const result = resolver(ctx);
    if (Array.isArray(result)) {
      return Object.fromEntries((result as ResolvedObjective[]).map((r) => [r.id, r.passed]));
    }
    return result as Record<string, boolean>;
  };
}

export function registerScenarios(cards: ScenarioRegistration[]): void {
  for (const card of cards) _registerScenarioId(card.id);

  _scenarioCatalog = new Map(
    cards
      .filter((card): card is ScenarioRegistration & { successCriteria: ScenarioSuccessCriteria } =>
        card.successCriteria !== undefined
      )
      .map((card) => [
        card.id,
        {
          id: card.id as ScenarioId,
          title: card.title,
          objectives: normalizeObjectives(card.objectives).map((o) => ({ ...o, completed: false })),
          hints: normalizeHints(card.hints),
          successCriteria: card.successCriteria,
          ...(card.hidden !== undefined ? { hidden: card.hidden } : {})
        }
      ])
  );

  _objectiveResolvers = new Map(
    cards
      .filter((card) => card.objectiveResolver !== undefined)
      .map((card) => [card.id, toObjectiveResolverFn(card.objectiveResolver!)])
  );

  _feedbackCatalog = new Map(
    cards
      .filter((card) => card.feedback !== undefined)
      .map((card) => [card.id, card.feedback!])
  );

  // Push the now-populated catalog into Zustand state.
  // cloneScenarioCatalog() reads _scenarioCatalog which is fully built above.
  // This runs synchronously before React mounts, so all components see a full catalog.
  useScenarioStore.setState({ catalog: cloneScenarioCatalog() });
  logger.info("registerScenarios", `Catalog populated`, { total: _scenarioCatalog.size, ids: Array.from(_scenarioCatalog.keys()) });
}

function getScenarioDefinition(id: string): ScenarioDefinition | undefined {
  if (_scenarioCatalog.size === 0) {
    console.error(
      "[WireOps] Scenario catalog is empty — @wireops/scenarios was not imported before store access. " +
      "Add `import \"@wireops/scenarios\"` as the first import in apps/web/src/main.tsx"
    );
  }
  return _scenarioCatalog.get(id);
}

function getObjectiveResolver(id: string): ((ctx: ObjectiveContext) => Record<string, boolean>) | undefined {
  return _objectiveResolvers.get(id);
}

const SCENARIO_STORE_VERSION = 3;

interface ScenarioValidationInput {
  scenarioId: ScenarioId;
  nodeTypes: InfraNodeType[];
  accuracy?: number;
  f1Score?: number;
  driftScore?: number;
  deployed?: boolean;
  totalCost?: number;
  uptime?: number;
  connectionCoverage?: number;
  latency?: number;
  throughput?: number;
  sliderValues?: Record<string, number>;
  dndPlacements?: Record<string, string[]>;
  quizAnswers?: Record<string, string>;
  commit?: boolean;
}

interface BuildValidationInput {
  scenario: ScenarioDefinition;
  nodeTypes: InfraNodeType[];
  accuracy?: number;
  f1Score?: number;
  driftScore?: number;
  deployed?: boolean;
  totalCost?: number;
  uptime?: number;
  connectionCoverage?: number;
  latency?: number;
  throughput?: number;
  sliderValues?: Record<string, number>;
  dndPlacements?: Record<string, string[]>;
  quizAnswers?: Record<string, string>;
}

function cloneObjectives(objectives: ScenarioObjective[]): ScenarioObjective[] {
  return objectives.map((objective) => ({ ...objective }));
}

function cloneScenarioCatalog(): Record<string, ScenarioDefinition> {
  return Object.fromEntries(
    Array.from(_scenarioCatalog.entries()).map(([scenarioId, scenario]) => [
      scenarioId,
      {
        ...scenario,
        objectives: cloneObjectives(scenario.objectives),
        hints: scenario.hints.map((hint) => ({ ...hint }))
      }
    ])
  );
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function formatPercent(value: number): string {
  return `${Math.round(value * 100)}%`;
}

function formatWholePercent(value: number): string {
  return `${Math.round(value)}%`;
}

function buildObjectiveCompletionMap(scenario: ScenarioDefinition, context: ObjectiveContext): Record<string, boolean> {
  const baseMap: Record<string, boolean> = Object.fromEntries(
    scenario.objectives.map((objective) => [objective.id, false])
  );
  const resolver = getObjectiveResolver(scenario.id);
  if (!resolver) return baseMap;
  return { ...baseMap, ...resolver(context) };
}

function buildValidationResult(input: BuildValidationInput): ScenarioValidationResult {
  const presentNodeTypes = new Set(input.nodeTypes);
  const requiredNodeTypes = input.scenario.successCriteria.requiredNodeTypes ?? [];
  const missingNodeTypes = requiredNodeTypes.filter((nodeType) => !presentNodeTypes.has(nodeType));

  const accuracy = clamp(input.accuracy ?? 0, 0, 1);
  const f1Score = clamp(input.f1Score ?? 0, 0, 1);
  const driftScore = clamp(input.driftScore ?? 0, 0, 100);
  const totalCost = Math.max(0, input.totalCost ?? 0);
  const uptime = clamp(input.uptime ?? 0, 0, 100);
  const connectionCoverage = clamp(input.connectionCoverage ?? 0, 0, 1);
  const deployed = Boolean(input.deployed);

  const criteria: ScenarioValidationResult["criteria"] = [];
  const feedback: string[] = [];

  if (requiredNodeTypes.length > 0) {
    const passed = missingNodeTypes.length === 0;
    criteria.push({
      id: "requiredNodeTypes",
      label: "Required node types",
      passed,
      actual: requiredNodeTypes.length - missingNodeTypes.length,
      target: requiredNodeTypes.length,
      operator: ">="
    });

    if (!passed) {
      feedback.push(`Missing required node types: ${missingNodeTypes.join(", ")}.`);
    }
  }

  if (input.scenario.successCriteria.minimumAccuracy !== undefined) {
    const target = input.scenario.successCriteria.minimumAccuracy;
    const passed = accuracy >= target;
    criteria.push({
      id: "minimumAccuracy",
      label: "Model accuracy",
      passed,
      actual: accuracy,
      target,
      operator: ">="
    });

    if (!passed) {
      feedback.push(`Accuracy ${formatPercent(accuracy)} is below target ${formatPercent(target)}.`);
    }
  }

  if (input.scenario.successCriteria.minimumF1 !== undefined) {
    const target = input.scenario.successCriteria.minimumF1;
    const passed = f1Score >= target;
    criteria.push({
      id: "minimumF1",
      label: "F1 score",
      passed,
      actual: f1Score,
      target,
      operator: ">="
    });

    if (!passed) {
      feedback.push(`F1 score ${formatPercent(f1Score)} is below target ${formatPercent(target)}.`);
    }
  }

  if (input.scenario.successCriteria.maximumDrift !== undefined) {
    const target = input.scenario.successCriteria.maximumDrift;
    const passed = driftScore <= target;
    criteria.push({
      id: "maximumDrift",
      label: "Drift threshold",
      passed,
      actual: driftScore,
      target,
      operator: "<="
    });

    if (!passed) {
      feedback.push(`Drift ${formatWholePercent(driftScore)} exceeds max ${formatWholePercent(target)}.`);
    }
  }

  if (input.scenario.successCriteria.minimumUptime !== undefined) {
    const target = input.scenario.successCriteria.minimumUptime;
    const passed = uptime >= target;
    criteria.push({
      id: "minimumUptime",
      label: "Estimated uptime",
      passed,
      actual: uptime,
      target,
      operator: ">="
    });

    if (!passed) {
      feedback.push(`Estimated uptime ${formatWholePercent(uptime)} is below target ${formatWholePercent(target)}.`);
    }
  }

  if (input.scenario.successCriteria.maximumTotalCost !== undefined) {
    const target = input.scenario.successCriteria.maximumTotalCost;
    const passed = totalCost <= target;
    criteria.push({
      id: "maximumTotalCost",
      label: "Total monthly cost",
      passed,
      actual: totalCost,
      target,
      operator: "<="
    });

    if (!passed) {
      feedback.push(`Total cost $${Math.round(totalCost)} is above budget $${Math.round(target)}.`);
    }
  }

  if (input.scenario.successCriteria.maximumLatency !== undefined) {
    const target = input.scenario.successCriteria.maximumLatency;
    const latencyValue = clamp(input.latency ?? 0, 0, 1000);
    const passed = latencyValue <= target;
    criteria.push({
      id: "maximumLatency",
      label: "Latency budget",
      passed,
      actual: latencyValue,
      target,
      operator: "<="
    });

    if (!passed) {
      feedback.push(`Latency ${latencyValue} ms exceeds maximum ${target} ms.`);
    }
  }

  if (input.scenario.successCriteria.minimumConnectionCoverage !== undefined) {
    const target = input.scenario.successCriteria.minimumConnectionCoverage;
    const passed = connectionCoverage >= target;
    criteria.push({
      id: "minimumConnectionCoverage",
      label: "Connected node coverage",
      passed,
      actual: connectionCoverage,
      target,
      operator: ">="
    });

    if (!passed) {
      feedback.push(
        `Connected node coverage ${formatPercent(connectionCoverage)} is below target ${formatPercent(target)}.`
      );
    }
  }

  if (input.scenario.successCriteria.requiresDeployment) {
    const passed = deployed;
    criteria.push({
      id: "requiresDeployment",
      label: "Deployment readiness",
      passed,
      actual: deployed,
      target: true,
      operator: "="
    });

    if (!passed) {
      feedback.push("Deployment step is still incomplete.");
    }
  }

  const contextBase: ObjectiveContext = {
    hasRequiredNodeTypes: missingNodeTypes.length === 0,
    accuracy,
    f1Score,
    driftScore,
    deployed,
    totalCost,
    uptime,
    connectionCoverage,
    ec2Count: input.nodeTypes.filter((nodeType) => nodeType === "ec2").length,
    hasDatasetFetcher: input.nodeTypes.includes("datasetFetcher"),
    hasTrainer: input.nodeTypes.includes("modelTrainer"),
    hasEvaluator: input.nodeTypes.includes("evaluator"),
    hasMLOpsDeployer: input.nodeTypes.includes("mlopsDeployer"),
    hasMonitor: input.nodeTypes.includes("monitor"),
    hasRds: input.nodeTypes.includes("rds"),
    hasLambda: input.nodeTypes.includes("lambda"),
    hasS3: input.nodeTypes.includes("s3"),
    hasRedis: input.nodeTypes.includes("redis"),
    hasApiGateway: input.nodeTypes.includes("apigateway"),
    hasCloudFront: input.nodeTypes.includes("cloudfront")
  };

  const context: ObjectiveContext = {
    ...contextBase,
    ...(input.sliderValues !== undefined ? { sliderValues: input.sliderValues } : {}),
    ...(input.dndPlacements !== undefined ? { dndPlacements: input.dndPlacements } : {}),
    ...(input.quizAnswers !== undefined ? { quizAnswers: input.quizAnswers } : {})
  };

  const objectiveMap = buildObjectiveCompletionMap(input.scenario, context);

  const completedObjectiveIds = input.scenario.objectives
    .filter((objective) => Boolean(objectiveMap[objective.id]))
    .map((objective) => objective.id);

  const allObjectivesCompleted = completedObjectiveIds.length === input.scenario.objectives.length;
  for (const objective of input.scenario.objectives) {
    if (!objectiveMap[objective.id]) {
      feedback.push(`Objective pending: ${objective.label}.`);
    }
  }

  const isValid = criteria.every((criterion) => criterion.passed) && allObjectivesCompleted;
  const xpAwarded = isValid ? input.scenario.objectives.length * 55 + 70 : 0;

  if (isValid && feedback.length === 0) {
    feedback.push("All success criteria passed. Run Validate to claim XP.");
  }

  return {
    isValid,
    completedObjectiveIds,
    xpAwarded,
    feedback,
    criteria
  };
}

interface ScenarioState {
  catalog: Record<string, ScenarioDefinition>;
  activeScenarioId: ScenarioId | null;
  completedScenarioIds: ScenarioId[];
  lastValidation: ScenarioValidationResult | null;
  setActiveScenario: (scenarioId: ScenarioId) => void;
  getScenario: (scenarioId: ScenarioId) => ScenarioDefinition | undefined;
  getObjectiveFeedback: (scenarioId: ScenarioId) => Record<string, string>;
  validateScenario: (input: ScenarioValidationInput) => ScenarioValidationResult;
  completeObjectives: (scenarioId: ScenarioId, objectiveIds: string[]) => void;
  resetScenarioProgress: (scenarioId: ScenarioId) => void;
}

export const useScenarioStore = create<ScenarioState>()(
  devtools(
    persist(
      (set, get) => ({
        catalog: cloneScenarioCatalog(),
        activeScenarioId: null,
        completedScenarioIds: [],
        lastValidation: null,
        setActiveScenario: (scenarioId) => {
          set({ activeScenarioId: scenarioId }, false, "scenario/setActiveScenario");
        },
        getScenario: (scenarioId) => {
          return get().catalog[scenarioId];
        },
        getObjectiveFeedback: (scenarioId) => {
          return _feedbackCatalog.get(scenarioId) ?? {};
        },
        validateScenario: (input) => {
          const scenario = get().catalog[input.scenarioId];
          if (!scenario) {
            logger.warn("validateScenario", `Scenario not in catalog — skipping validation`, { scenarioId: input.scenarioId, catalogSize: Object.keys(get().catalog).length });
            return { isValid: false, completedObjectiveIds: [], xpAwarded: 0, feedback: [], criteria: [] };
          }
          const result = scenarioValidationResultSchema.parse(
            buildValidationResult({
              scenario,
              nodeTypes: input.nodeTypes,
              ...(input.accuracy !== undefined ? { accuracy: input.accuracy } : {}),
              ...(input.f1Score !== undefined ? { f1Score: input.f1Score } : {}),
              ...(input.driftScore !== undefined ? { driftScore: input.driftScore } : {}),
              ...(input.deployed !== undefined ? { deployed: input.deployed } : {}),
              ...(input.totalCost !== undefined ? { totalCost: input.totalCost } : {}),
              ...(input.uptime !== undefined ? { uptime: input.uptime } : {}),
              ...(input.connectionCoverage !== undefined ? { connectionCoverage: input.connectionCoverage } : {}),
              ...(input.sliderValues !== undefined ? { sliderValues: input.sliderValues } : {}),
              ...(input.dndPlacements !== undefined ? { dndPlacements: input.dndPlacements } : {}),
              ...(input.quizAnswers !== undefined ? { quizAnswers: input.quizAnswers } : {})
            })
          );

          if (input.commit) {
            const updatedScenario: ScenarioDefinition = {
              ...scenario,
              objectives: scenario.objectives.map((objective) =>
                result.completedObjectiveIds.includes(objective.id) ? { ...objective, completed: true } : objective
              )
            };

            set(
              (state) => ({
                catalog: {
                  ...state.catalog,
                  [input.scenarioId]: updatedScenario
                },
                completedScenarioIds:
                  updatedScenario.objectives.every((objective) => objective.completed) &&
                  !state.completedScenarioIds.includes(input.scenarioId)
                    ? [...state.completedScenarioIds, input.scenarioId]
                    : state.completedScenarioIds,
                lastValidation: result
              }),
              false,
              "scenario/validateScenarioCommit"
            );

            return result;
          }

          set({ lastValidation: result }, false, "scenario/validateScenario");
          return result;
        },
        completeObjectives: (scenarioId, objectiveIds) => {
          const scenario = get().catalog[scenarioId];
          if (!scenario) return;
          const updatedScenario: ScenarioDefinition = {
            ...scenario,
            objectives: scenario.objectives.map((objective) =>
              objectiveIds.includes(objective.id) ? { ...objective, completed: true } : objective
            )
          };

          set(
            (state) => ({
              catalog: {
                ...state.catalog,
                [scenarioId]: updatedScenario
              },
              completedScenarioIds:
                updatedScenario.objectives.every((objective) => objective.completed) &&
                !state.completedScenarioIds.includes(scenarioId)
                  ? [...state.completedScenarioIds, scenarioId]
                  : state.completedScenarioIds
            }),
            false,
            "scenario/completeObjectives"
          );
        },
        resetScenarioProgress: (scenarioId) => {
          const scenario = get().catalog[scenarioId];
          const original = getScenarioDefinition(scenarioId);
          if (!scenario || !original) return;
          const resetScenario: ScenarioDefinition = {
            ...scenario,
            objectives: cloneObjectives(original.objectives)
          };

          set(
            (state) => ({
              catalog: {
                ...state.catalog,
                [scenarioId]: resetScenario
              },
              completedScenarioIds: state.completedScenarioIds.filter((id) => id !== scenarioId)
            }),
            false,
            "scenario/resetScenarioProgress"
          );
        }
      }),
      {
        name: "wireops-scenarios",
        version: SCENARIO_STORE_VERSION,
        migrate: (persistedState) => {
          const state = persistedState as Partial<ScenarioState> | undefined;
          return {
            activeScenarioId: state?.activeScenarioId ?? null
          };
        },
        partialize: (state) => ({
          activeScenarioId: state.activeScenarioId
        }),
        onRehydrateStorage: () => (_state) => {
          if (_scenarioCatalog.size > 0) {
            useScenarioStore.setState({ catalog: cloneScenarioCatalog() });
          }
        }
      }
    ),
    {
      name: "wireops-scenario-store"
    }
  )
);
