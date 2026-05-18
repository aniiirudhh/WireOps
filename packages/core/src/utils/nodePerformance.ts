export interface CapacityInput {
  cpu: number;
  ram: number;
  cost: number;
}

export interface NodeCardMetric {
  value: string | number;
  label: string;
}

export function deriveCapacityMetrics(input: CapacityInput) {
  const { cpu, ram, cost } = input;
  const throughputBase = cpu * 13 + Math.sqrt(ram + 1) * 7.5;
  const costBoost = 1 + Math.min(cost / 2500, 0.3);
  const throughput = Math.round(throughputBase * costBoost);
  const latency = Math.max(10, Math.min(180, Math.round(160 - cpu * 2 - ram * 0.35 - (cost / 80))));
  const reliability = Number(Math.min(99.9, 70 + cpu * 0.85 + ram * 0.25 - cost * 0.003).toFixed(1));

  return { throughput, latency, reliability };
}

export function deriveNodeCardPrimaryMetric(
  nodeType: string,
  config: CapacityInput
): NodeCardMetric {
  switch (nodeType) {
    case "ec2":
      return { value: `${config.cpu * 200}/s`, label: "Req/s" };
    case "rds":
      return { value: `${config.ram * 10}`, label: "Connections" };
    case "lb":
      return { value: `${config.cpu * 200}/s`, label: "RPS" };
    case "vpc":
      return { value: `${config.cpu}`, label: "Subnets" };
    case "lambda":
      return { value: `${config.cpu * 100}/s`, label: "Invoc/s" };
    case "s3":
      return { value: `${config.cpu * 1000}/s`, label: "Req/s" };
    case "redis":
      return { value: `${config.ram * 3}%`, label: "Hit Rate" };
    case "apigateway":
      return { value: `${config.cpu * 500}/s`, label: "RPS" };
    case "cloudfront":
      return { value: `${config.cpu * 3}`, label: "Edge PoPs" };
    default:
      return {
        value: `${Math.round(deriveCapacityMetrics(config).throughput)}`,
        label: "Throughput"
      };
  }
}

export function deriveNodeCardSecondaryMetrics(
  nodeType: string,
  config: CapacityInput
): NodeCardMetric[] {
  switch (nodeType) {
    case "ec2":
      return [{ label: "RAM", value: config.ram }, { label: "Cost", value: `$${config.cost}` }];
    case "vpc":
      return [{ label: "Routes", value: config.ram }, { label: "Cost", value: `$${config.cost}` }];
    case "lb":
      return [
        { label: "Algorithm", value: config.cost < 80 ? "RR" : config.cost < 150 ? "LC" : "IH" },
        { label: "Checks", value: `${Math.floor(config.ram / 2)}s` }
      ];
    case "rds":
      return [
        { label: "Storage", value: `${Math.floor(config.cost / 2)} GB` },
        { label: "Replication", value: config.cpu >= 8 ? "Multi-AZ" : config.cpu >= 4 ? "Read" : "Single" }
      ];
    case "lambda":
      return [
        { label: "Timeout", value: `${Math.floor(config.ram / 2)}s` },
        { label: "Cost", value: `$${config.cost}` }
      ];
    case "s3":
      return [
        { label: "Storage", value: `${Math.floor(config.cost / 2)} GB` },
        { label: "Cost", value: `$${config.cost}` }
      ];
    case "redis":
      return [
        { label: "Max Mem", value: `${Math.floor(config.cost / 4)} GB` },
        { label: "Cost", value: `$${config.cost}` }
      ];
    case "apigateway":
      return [
        { label: "Auth", value: config.cost < 80 ? "Key" : config.cost < 150 ? "JWT" : "mTLS" },
        { label: "Cost", value: `$${config.cost}` }
      ];
    case "cloudfront":
      return [
        { label: "Cache Hit", value: `${config.ram * 5}%` },
        { label: "Cost", value: `$${config.cost}` }
      ];
    default:
      return [{ label: "RAM", value: config.ram }, { label: "Cost", value: `$${config.cost}` }];
  }
}

export function deriveDatasetMetrics(fetchLimit: number, validationRulesCount: number) {
  const sanitizedLimit = Math.max(100, fetchLimit);
  const rules = Math.max(1, validationRulesCount);
  const ruleImpact = 1 - Math.min(0.5, rules * 0.04);
  const fetchRate = Math.round(sanitizedLimit * ruleImpact);
  const dataQuality = Number(Math.min(100, 60 + rules * 3 + Math.log10(sanitizedLimit + 10) * 10).toFixed(1));
  return { fetchRate, dataQuality };
}

export function deriveTrainingMetrics(
  epochs: number,
  batchSize: number,
  imageSize: number,
  trainingProgress: number
) {
  const effectiveEpochs = Math.max(1, epochs);
  const effectiveBatch = Math.max(8, batchSize);
  const sizeFactor = imageSize / 128;
  const durationBase = effectiveEpochs * sizeFactor * (effectiveBatch / 16);
  const trainingDuration = Math.round(30 + durationBase);
  const accuracy =
    Math.min(0.99, 0.6 + Math.log2(effectiveEpochs + 1) * 0.04 + Math.sqrt(effectiveBatch) * 0.005);
  const progress = Math.min(100, Math.max(0, trainingProgress));
  return { trainingDuration, expectedAccuracy: Number(accuracy.toFixed(2)), progress };
}

export function deriveDeploymentMetrics(replicas: number, rolloutPercent: number) {
  const effectiveReplicas = Math.max(1, replicas);
  const confidence = Math.min(100, 40 + effectiveReplicas * 5 + rolloutPercent * 0.35);
  const scaleHeadroom = Math.min(100, effectiveReplicas * 4 + rolloutPercent * 0.2);
  return { deploymentConfidence: Number(confidence.toFixed(1)), scaleHeadroom: Number(scaleHeadroom.toFixed(1)) };
}

export function deriveMonitoringMetrics(driftScore: number, feedbackItems: number, autoRetrainReady: boolean | undefined) {
  const drift = Math.min(100, Math.max(0, driftScore));
  const feedbackImpact = Math.min(40, feedbackItems * 0.5);
  const driftRisk = Math.min(100, drift + feedbackImpact);
  const retrainBonusReady = Boolean(autoRetrainReady) || drift > 25;
  return { driftRisk: Number(driftRisk.toFixed(1)), retrainBonusReady };
}
