export interface CapacityInput {
    cpu: number;
    ram: number;
    cost: number;
}
export declare function deriveCapacityMetrics(input: CapacityInput): {
    throughput: number;
    latency: number;
    reliability: number;
};
export declare function deriveDatasetMetrics(fetchLimit: number, validationRulesCount: number): {
    fetchRate: number;
    dataQuality: number;
};
export declare function deriveTrainingMetrics(epochs: number, batchSize: number, imageSize: number, trainingProgress: number): {
    trainingDuration: number;
    expectedAccuracy: number;
    progress: number;
};
export declare function deriveDeploymentMetrics(replicas: number, rolloutPercent: number): {
    deploymentConfidence: number;
    scaleHeadroom: number;
};
export declare function deriveMonitoringMetrics(driftScore: number, feedbackItems: number, autoRetrainReady: boolean | undefined): {
    driftRisk: number;
    retrainBonusReady: boolean;
};
//# sourceMappingURL=nodePerformance.d.ts.map