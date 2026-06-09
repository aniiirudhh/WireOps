import type { RuntimeInfraNodeData } from "../types/simulation";

export type DraftData = RuntimeInfraNodeData & {
  datasetSource?: string;
  fetchLimit?: number;
  validationRulesCount?: number;
  epochs?: number;
  batchSize?: number;
  imageSize?: number;
  trainingProgress?: number;
  accuracy?: number;
  f1Score?: number;
  confusionTotal?: number;
  successCriteriaMet?: boolean;
  targetPlatform?: string;
  replicas?: number;
  rolloutPercent?: number;
  driftScore?: number;
  feedbackItems?: number;
  autoRetrainReady?: boolean;
  throughput?: number;
  latency?: number;
  reliability?: number;
  fetchRate?: number;
  dataQuality?: number;
  trainingDuration?: number;
  expectedAccuracy?: number;
  deploymentConfidence?: number;
  scaleHeadroom?: number;
  driftRisk?: number;
  retrainBonusReady?: boolean;
};

export function coerceNumber(value: number | undefined, fallback: number): number {
  return Number.isFinite(value) ? Number(value) : fallback;
}

export function buildTrainingSeries(draft: DraftData) {
  const progress = coerceNumber(draft.trainingProgress, 60);
  const accuracy = coerceNumber(draft.accuracy, 0.89);
  const f1 = coerceNumber(draft.f1Score, 0.85);
  return Array.from({ length: 5 }, (_, index) => {
    const ratio = (index + 1) / 5;
    return {
      epoch: `E${index + 1}`,
      progress: Math.min(100, Math.round(progress * ratio)),
      accuracy: Number((0.58 + (accuracy - 0.58) * ratio).toFixed(2)),
      f1: Number((0.5 + (f1 - 0.5) * ratio).toFixed(2))
    };
  });
}

export function buildConfusionSeries(draft: DraftData) {
  const total = Math.max(20, coerceNumber(draft.confusionTotal, 180));
  const accuracy = Math.min(0.99, Math.max(0.5, coerceNumber(draft.accuracy, 0.89)));
  const tp = Math.round(total * accuracy * 0.52);
  const tn = Math.round(total * accuracy * 0.48);
  const remainder = Math.max(0, total - tp - tn);
  const fp = Math.round(remainder * 0.45);
  const fn = Math.max(0, remainder - fp);
  return [
    { name: "TP", value: tp },
    { name: "TN", value: tn },
    { name: "FP", value: fp },
    { name: "FN", value: fn }
  ];
}
