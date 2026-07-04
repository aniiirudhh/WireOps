import {
  appendScenarioIds,
  registerScenarioIds,
  type ObjectiveContext,
  type ObjectiveResolverFn,
  type ObjectiveResolverFnV2,
  type ResolvedObjective,
  type ScenarioDefinition,
  type ScenarioHint,
  type ScenarioId,
  type ScenarioObjective,
  type ScenarioSuccessCriteria
} from "../types/simulation";

export interface ScenarioRegistration {
  id: string;
  title: string;
  xpReward: number;
  objectives: Array<{ id: string; label: string }> | string[];
  hints: Array<{ id: string; text: string }> | string[];
  successCriteria?: ScenarioSuccessCriteria;
  objectiveResolver?: ObjectiveResolverFn | ObjectiveResolverFnV2;
  hidden?: boolean;
  feedback?: Record<string, string>;
}

interface NormalizedScenarioRegistration {
  id: ScenarioId;
  title: string;
  xpReward: number;
  objectives: ScenarioObjective[];
  hints: ScenarioHint[];
  successCriteria?: ScenarioSuccessCriteria;
  objectiveResolver?: ObjectiveResolverFn;
  hidden?: boolean;
  feedback?: Record<string, string>;
}

interface ScenarioRegistrySnapshot {
  scenarioIds: ScenarioId[];
  scenarioCatalog: Map<string, ScenarioDefinition>;
  objectiveResolvers: Map<string, ObjectiveResolverFn>;
  feedbackCatalog: Map<string, Record<string, string>>;
}

function createEmptySnapshot(): ScenarioRegistrySnapshot {
  return {
    scenarioIds: [],
    scenarioCatalog: new Map(),
    objectiveResolvers: new Map(),
    feedbackCatalog: new Map()
  };
}

let registrySnapshot = createEmptySnapshot();

function normalizeObjectives(
  objectives: ScenarioRegistration["objectives"]
): ScenarioObjective[] {
  return objectives.map((objective, index) => {
    if (typeof objective === "string") {
      return { id: `obj-${index}`, label: objective, completed: false };
    }
    return { ...objective, completed: false };
  });
}

function normalizeHints(hints: ScenarioRegistration["hints"]): ScenarioHint[] {
  return hints.map((hint, index) => {
    if (typeof hint === "string") {
      return { id: `hint-${index}`, text: hint };
    }
    return { ...hint };
  });
}

function toObjectiveResolverFn(
  resolver: ObjectiveResolverFn | ObjectiveResolverFnV2
): ObjectiveResolverFn {
  return (context: ObjectiveContext): Record<string, boolean> => {
    const result = resolver(context);
    if (!Array.isArray(result)) {
      return result as Record<string, boolean>;
    }

    return Object.fromEntries(
      (result as ResolvedObjective[]).map((objective) => [objective.id, objective.passed])
    );
  };
}

function normalizeScenarioRegistration(
  registration: ScenarioRegistration
): NormalizedScenarioRegistration {
  return {
    id: registration.id as ScenarioId,
    title: registration.title,
    xpReward: registration.xpReward,
    objectives: normalizeObjectives(registration.objectives),
    hints: normalizeHints(registration.hints),
    ...(registration.successCriteria !== undefined
      ? { successCriteria: registration.successCriteria }
      : {}),
    ...(registration.objectiveResolver !== undefined
      ? { objectiveResolver: toObjectiveResolverFn(registration.objectiveResolver) }
      : {}),
    ...(registration.hidden !== undefined ? { hidden: registration.hidden } : {}),
    ...(registration.feedback !== undefined ? { feedback: registration.feedback } : {})
  };
}

function cloneScenarioObjectives(objectives: ScenarioObjective[]): ScenarioObjective[] {
  return objectives.map((objective) => ({ ...objective }));
}

function cloneScenarioHints(hints: ScenarioHint[]): ScenarioHint[] {
  return hints.map((hint) => ({ ...hint }));
}

export function cloneScenarioCatalog(): Record<string, ScenarioDefinition> {
  return Object.fromEntries(
    Array.from(registrySnapshot.scenarioCatalog.entries()).map(([scenarioId, scenario]) => [
      scenarioId,
      {
        ...scenario,
        objectives: cloneScenarioObjectives(scenario.objectives),
        hints: cloneScenarioHints(scenario.hints)
      }
    ])
  );
}

export function cloneScenarioDefinition(
  scenario: ScenarioDefinition
): ScenarioDefinition {
  return {
    ...scenario,
    objectives: cloneScenarioObjectives(scenario.objectives),
    hints: cloneScenarioHints(scenario.hints)
  };
}

export function registerScenarioDefinitions(
  registrations: ScenarioRegistration[]
): { total: number; ids: ScenarioId[] } {
  const normalized = registrations.map(normalizeScenarioRegistration);
  registerScenarioIds(normalized.map((registration) => registration.id));

  registrySnapshot = {
    scenarioIds: normalized.map((registration) => registration.id),
    scenarioCatalog: new Map(
      normalized
        .filter(
          (
            registration
          ): registration is NormalizedScenarioRegistration & {
            successCriteria: ScenarioSuccessCriteria;
          } => registration.successCriteria !== undefined
        )
        .map((registration) => [
          registration.id,
          {
            id: registration.id,
            title: registration.title,
            xpReward: registration.xpReward,
            objectives: cloneScenarioObjectives(registration.objectives),
            hints: cloneScenarioHints(registration.hints),
            successCriteria: registration.successCriteria,
            ...(registration.hidden !== undefined
              ? { hidden: registration.hidden }
              : {})
          }
        ])
    ),
    objectiveResolvers: new Map(
      normalized
        .filter(
          (
            registration
          ): registration is NormalizedScenarioRegistration & {
            objectiveResolver: ObjectiveResolverFn;
          } => registration.objectiveResolver !== undefined
        )
        .map((registration) => [registration.id, registration.objectiveResolver])
    ),
    feedbackCatalog: new Map(
      normalized
        .filter(
          (
            registration
          ): registration is NormalizedScenarioRegistration & {
            feedback: Record<string, string>;
          } => registration.feedback !== undefined
        )
        .map((registration) => [registration.id, registration.feedback])
    )
  };

  return {
    total: registrySnapshot.scenarioCatalog.size,
    ids: [...registrySnapshot.scenarioIds]
  };
}

// Additive registration for runtime-fetched (pro) content. Unlike
// registerScenarioDefinitions this MERGES into the current snapshot instead of
// replacing it — the startup catalog of free scenarios is preserved. A new
// snapshot object is built from the existing maps plus the new entries; the
// previous snapshot is never mutated.
export function mergeScenarioDefinitions(
  registrations: ScenarioRegistration[]
): { total: number; ids: ScenarioId[] } {
  const normalized = registrations.map(normalizeScenarioRegistration);
  appendScenarioIds(normalized.map((registration) => registration.id));

  const existingIds = new Set(registrySnapshot.scenarioIds);
  const scenarioIds = [
    ...registrySnapshot.scenarioIds,
    ...normalized
      .map((registration) => registration.id)
      .filter((id) => !existingIds.has(id))
  ];

  const scenarioCatalog = new Map(registrySnapshot.scenarioCatalog);
  const objectiveResolvers = new Map(registrySnapshot.objectiveResolvers);
  const feedbackCatalog = new Map(registrySnapshot.feedbackCatalog);

  for (const registration of normalized) {
    if (registration.successCriteria !== undefined) {
      scenarioCatalog.set(registration.id, {
        id: registration.id,
        title: registration.title,
        xpReward: registration.xpReward,
        objectives: cloneScenarioObjectives(registration.objectives),
        hints: cloneScenarioHints(registration.hints),
        successCriteria: registration.successCriteria,
        ...(registration.hidden !== undefined ? { hidden: registration.hidden } : {})
      });
    }
    if (registration.objectiveResolver !== undefined) {
      objectiveResolvers.set(registration.id, registration.objectiveResolver);
    }
    if (registration.feedback !== undefined) {
      feedbackCatalog.set(registration.id, registration.feedback);
    }
  }

  registrySnapshot = {
    scenarioIds,
    scenarioCatalog,
    objectiveResolvers,
    feedbackCatalog
  };

  return {
    total: registrySnapshot.scenarioCatalog.size,
    ids: [...registrySnapshot.scenarioIds]
  };
}

export function hasRegisteredScenarioDefinitions(): boolean {
  return registrySnapshot.scenarioIds.length > 0;
}

export function getScenarioDefinition(
  scenarioId: string
): ScenarioDefinition | undefined {
  return registrySnapshot.scenarioCatalog.get(scenarioId);
}

export function getScenarioObjectiveResolver(
  scenarioId: string
): ObjectiveResolverFn | undefined {
  return registrySnapshot.objectiveResolvers.get(scenarioId);
}

export function getScenarioObjectiveFeedback(
  scenarioId: string
): Record<string, string> {
  return registrySnapshot.feedbackCatalog.get(scenarioId) ?? {};
}
