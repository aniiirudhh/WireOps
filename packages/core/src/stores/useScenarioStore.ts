import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import { logger } from "../lib/logger";
import { scenarioValidationResultSchema } from "../schemas/simulationSchemas";
import type {
  ScenarioDefinition,
  ScenarioId,
  ScenarioValidationResult
} from "../types/simulation";
import {
  buildValidationResult,
  type ScenarioValidationInput
} from "./scenarioValidation";
import {
  cloneScenarioCatalog,
  cloneScenarioDefinition,
  getScenarioDefinition,
  getScenarioObjectiveFeedback,
  getScenarioObjectiveResolver,
  hasRegisteredScenarioDefinitions,
  mergeScenarioDefinitions,
  registerScenarioDefinitions,
  type ScenarioRegistration
} from "./scenarioRegistry";

export function registerScenarios(cards: ScenarioRegistration[]): void {
  const { total, ids } = registerScenarioDefinitions(cards);
  useScenarioStore.setState({ catalog: cloneScenarioCatalog() });
  logger.info("registerScenarios", "Catalog populated", { total, ids });
}

// Runtime-additive registration for server-served (pro) definitions. MERGES
// into the existing registry — never call registerScenarios() for post-startup
// content, because it REPLACES the whole catalog and would drop every free
// scenario registered by "@wireops/scenarios" at startup.
export function registerAdditionalScenarios(cards: ScenarioRegistration[]): void {
  const { total, ids } = mergeScenarioDefinitions(cards);
  useScenarioStore.setState({ catalog: cloneScenarioCatalog() });
  logger.info("registerAdditionalScenarios", "Catalog merged", { total, ids });
}

export function assertScenarioCatalogReady(): void {
  if (hasRegisteredScenarioDefinitions()) {
    return;
  }

  throw new Error(
    "[WireOps] Scenario catalog is empty. Import \"@wireops/scenarios\" before rendering the app."
  );
}

const SCENARIO_STORE_VERSION = 3;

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
          return getScenarioObjectiveFeedback(scenarioId);
        },
        validateScenario: (input) => {
          const scenario = get().catalog[input.scenarioId];
          if (!scenario) {
            logger.warn("validateScenario", `Scenario not in catalog — skipping validation`, { scenarioId: input.scenarioId, catalogSize: Object.keys(get().catalog).length });
            return { isValid: false, completedObjectiveIds: [], xpAwarded: 0, feedback: [], criteria: [] };
          }
          const resolveObjectives = getScenarioObjectiveResolver(input.scenarioId);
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
              ...(input.latency !== undefined ? { latency: input.latency } : {}),
              ...(input.throughput !== undefined ? { throughput: input.throughput } : {}),
              ...(input.sliderValues !== undefined ? { sliderValues: input.sliderValues } : {}),
              ...(input.dndPlacements !== undefined ? { dndPlacements: input.dndPlacements } : {}),
              ...(input.quizAnswers !== undefined ? { quizAnswers: input.quizAnswers } : {}),
              ...(resolveObjectives !== undefined ? { resolveObjectives } : {})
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
          const resetScenario: ScenarioDefinition = cloneScenarioDefinition(original);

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
          if (hasRegisteredScenarioDefinitions()) {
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
