import { deriveCapacityMetrics, type InfraNodeType, type ScenePayload } from "@wireops/core";

interface SceneSignals {
  nodeTypes: InfraNodeType[];
  accuracy: number;
  f1Score: number;
  driftScore: number;
  deployed: boolean;
  totalCost: number;
  uptime: number;
  connectionCoverage: number;
  latency: number;
  throughput: number;
}

export function getSceneSignals(scene: ScenePayload): SceneSignals {
  let accuracy = 0;
  let f1Score = 0;
  let driftScore = 0;
  let deployed = false;
  let totalCost = 0;

  const nodeTypes = scene.nodes.map((node) => node.type as InfraNodeType);
  const connectedNodeIds = new Set<string>();
  const latencySamples: number[] = [];
  const throughputSamples: number[] = [];
  const baseCapacity = deriveCapacityMetrics({ cpu: 2, ram: 4, cost: 60 });

  for (const node of scene.nodes) {
    totalCost += Number(node.data.config?.cost ?? 0);

    if (node.type === "evaluator") {
      accuracy = Math.max(accuracy, Number(node.data.accuracy ?? 0));
      f1Score = Math.max(f1Score, Number(node.data.f1Score ?? 0));
    }

    if (node.type === "monitor") {
      driftScore = Math.max(driftScore, Number(node.data.driftScore ?? 0));
    }

    if (node.type === "mlopsDeployer") {
      deployed = deployed || Number(node.data.rolloutPercent ?? 0) >= 100;
    }

    const fallbackCapacity = deriveCapacityMetrics({
      cpu: Number(node.data.config?.cpu ?? 2),
      ram: Number(node.data.config?.ram ?? 4),
      cost: Number(node.data.config?.cost ?? 60)
    });
    const nodeLatency = Number(node.data.latency ?? fallbackCapacity.latency);
    const nodeThroughput = Number(node.data.throughput ?? fallbackCapacity.throughput);
    latencySamples.push(nodeLatency);
    throughputSamples.push(nodeThroughput);
  }

  for (const edge of scene.edges) {
    connectedNodeIds.add(edge.source);
    connectedNodeIds.add(edge.target);
  }

  const nodeCount = scene.nodes.length;
  const connectionCoverage = nodeCount > 0 ? connectedNodeIds.size / nodeCount : 0;
  const hasLoadBalancer = nodeTypes.includes("lb");
  const hasMonitor = nodeTypes.includes("monitor");
  const redundantCompute = nodeTypes.filter((nodeType) => nodeType === "ec2").length >= 2;

  const uptimeEstimate = Math.min(
    99.9,
    Math.max(
      80,
      90 +
        connectionCoverage * 6 +
        (hasLoadBalancer ? 1.8 : 0) +
        (hasMonitor ? 1.3 : 0) +
        (redundantCompute ? 1.4 : 0) -
        driftScore * 0.08
    )
  );

  const averageLatency = latencySamples.length
    ? Math.round(latencySamples.reduce((sum, value) => sum + value, 0) / latencySamples.length)
    : baseCapacity.latency;
  const totalThroughput = throughputSamples.reduce((sum, value) => sum + value, 0);

  return {
    nodeTypes,
    accuracy,
    f1Score,
    driftScore,
    deployed,
    totalCost,
    uptime: uptimeEstimate,
    connectionCoverage,
    latency: averageLatency,
    throughput: totalThroughput
  };
}
