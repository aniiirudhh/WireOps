import type {
  InfraNodeType,
  ObjectiveContext,
  ScenarioDefinition,
  ScenarioId,
  ScenarioValidationResult
} from "../types/simulation";

export interface ScenarioValidationInput {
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

export interface BuildValidationInput {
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
  resolveObjectives?: (context: ObjectiveContext) => Record<string, boolean>;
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

function buildObjectiveCompletionMap(
  scenario: ScenarioDefinition,
  context: ObjectiveContext,
  resolveObjectives?: (context: ObjectiveContext) => Record<string, boolean>
): Record<string, boolean> {
  const baseMap: Record<string, boolean> = Object.fromEntries(
    scenario.objectives.map((objective) => [objective.id, false])
  );

  if (!resolveObjectives) {
    return baseMap;
  }

  return { ...baseMap, ...resolveObjectives(context) };
}

export function buildValidationResult(
  input: BuildValidationInput
): ScenarioValidationResult {
  const presentNodeTypes = new Set(input.nodeTypes);
  const requiredNodeTypes = input.scenario.successCriteria.requiredNodeTypes ?? [];
  const missingNodeTypes = requiredNodeTypes.filter(
    (nodeType) => !presentNodeTypes.has(nodeType)
  );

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
      feedback.push(
        `Accuracy ${formatPercent(accuracy)} is below target ${formatPercent(target)}.`
      );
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
      feedback.push(
        `F1 score ${formatPercent(f1Score)} is below target ${formatPercent(target)}.`
      );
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
      feedback.push(
        `Drift ${formatWholePercent(driftScore)} exceeds max ${formatWholePercent(target)}.`
      );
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
      feedback.push(
        `Estimated uptime ${formatWholePercent(uptime)} is below target ${formatWholePercent(
          target
        )}.`
      );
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
      feedback.push(
        `Total cost $${Math.round(totalCost)} is above budget $${Math.round(target)}.`
      );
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
        `Connected node coverage ${formatPercent(
          connectionCoverage
        )} is below target ${formatPercent(target)}.`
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

  const context: ObjectiveContext = {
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
    hasCloudFront: input.nodeTypes.includes("cloudfront"),
    ...(input.sliderValues !== undefined ? { sliderValues: input.sliderValues } : {}),
    ...(input.dndPlacements !== undefined
      ? { dndPlacements: input.dndPlacements }
      : {}),
    ...(input.quizAnswers !== undefined ? { quizAnswers: input.quizAnswers } : {})
  };

  const objectiveMap = buildObjectiveCompletionMap(
    input.scenario,
    context,
    input.resolveObjectives
  );

  const completedObjectiveIds = input.scenario.objectives
    .filter((objective) => Boolean(objectiveMap[objective.id]))
    .map((objective) => objective.id);

  const allObjectivesCompleted =
    completedObjectiveIds.length === input.scenario.objectives.length;

  for (const objective of input.scenario.objectives) {
    if (!objectiveMap[objective.id]) {
      feedback.push(`Objective pending: ${objective.label}.`);
    }
  }

  const isValid = criteria.every((criterion) => criterion.passed) && allObjectivesCompleted;
  const xpAwarded = isValid ? input.scenario.xpReward : 0;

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
