import { memo, useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import {
  addEdge,
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  type Connection
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { ConfigPanel } from "./ConfigPanel";
import { ScenarioEdge } from "./edges/ScenarioEdge";
import { deriveCapacityMetrics } from "../utils/nodePerformance";
import { validateConnection } from "../utils/connectionRules";
import { ApiGatewayNode } from "./nodes/ApiGatewayNode";
import { CloudFrontNode } from "./nodes/CloudFrontNode";
import { DatasetFetcherNode } from "./nodes/DatasetFetcherNode";
import { EC2Node } from "./nodes/EC2Node";
import { EvaluatorNode } from "./nodes/EvaluatorNode";
import { LambdaNode } from "./nodes/LambdaNode";
import { LBNode } from "./nodes/LBNode";
import { MLOpsDeployerNode } from "./nodes/MLOpsDeployerNode";
import { ModelTrainerNode } from "./nodes/ModelTrainerNode";
import { MonitorNode } from "./nodes/MonitorNode";
import { RDSNode } from "./nodes/RDSNode";
import { RedisNode } from "./nodes/RedisNode";
import { S3Node } from "./nodes/S3Node";
import { VPCNode } from "./nodes/VPCNode";
import { useCollabStore } from "../stores/useCollabStore";
import { useProgressStore } from "../stores/useProgressStore";
import { sanitizeScenePayload, type InfraEdge, type InfraNode, type ScenePayload } from "../types/simulation";

export interface InteractiveCanvasProps {
  initialScene?: ScenePayload;
  className?: string;
  readOnly?: boolean;
  onSceneChange?: (scene: ScenePayload) => void;
}

const nodeTypes = {
  ec2: EC2Node,
  rds: RDSNode,
  lb: LBNode,
  vpc: VPCNode,
  datasetFetcher: DatasetFetcherNode,
  modelTrainer: ModelTrainerNode,
  evaluator: EvaluatorNode,
  mlopsDeployer: MLOpsDeployerNode,
  monitor: MonitorNode,
  lambda: LambdaNode,
  s3: S3Node,
  redis: RedisNode,
  apigateway: ApiGatewayNode,
  cloudfront: CloudFrontNode
} as const;

const edgeTypes = {
  scenario: ScenarioEdge
};

const DEFAULT_SCENE: ScenePayload = {
  nodes: [
    {
      id: "vpc-1",
      type: "vpc",
      position: { x: 80, y: 180 },
      data: {
        label: "VPC",
        description: "Network boundary and subnets",
        config: { cpu: 2, ram: 8, cost: 40 }
      }
    },
    {
      id: "lb-1",
      type: "lb",
      position: { x: 320, y: 180 },
      data: {
        label: "Load Balancer",
        description: "Traffic distribution",
        config: { cpu: 2, ram: 4, cost: 65 }
      }
    },
    {
      id: "ec2-1",
      type: "ec2",
      position: { x: 560, y: 110 },
      data: {
        label: "EC2 App",
        description: "Compute instance running services",
        config: { cpu: 4, ram: 16, cost: 180 }
      }
    },
    {
      id: "rds-1",
      type: "rds",
      position: { x: 560, y: 280 },
      data: {
        label: "RDS",
        description: "Managed relational database",
        config: { cpu: 4, ram: 24, cost: 240 }
      }
    }
  ],
  edges: [
    { id: "e-vpc-lb", source: "vpc-1", target: "lb-1", animated: true },
    { id: "e-lb-ec2", source: "lb-1", target: "ec2-1", animated: true },
    { id: "e-ec2-rds", source: "ec2-1", target: "rds-1", animated: true }
  ]
};

function InteractiveCanvasInner({ initialScene, className, readOnly = false, onSceneChange }: InteractiveCanvasProps) {
  const sourceScene = initialScene ? sanitizeScenePayload(initialScene) : DEFAULT_SCENE;

  const [nodes, setNodes, onNodesChange] = useNodesState<InfraNode>(sourceScene.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState<InfraEdge>(sourceScene.edges);
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);
  const [blockedToast, setBlockedToast] = useState<string | null>(null);

  const deferredNodes = useDeferredValue(nodes);
  const deferredEdges = useDeferredValue(edges);

  const edgeCountMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const edge of deferredEdges) {
      map.set(edge.source, (map.get(edge.source) ?? 0) + 1);
      map.set(edge.target, (map.get(edge.target) ?? 0) + 1);
    }
    return map;
  }, [deferredEdges]);

  const highlightNode = useCollabStore((state) => state.highlightNode);
  const clearHighlight = useCollabStore((state) => state.clearHighlight);
  const collabInitialize = useCollabStore((state) => state.initialize);
  const collabDestroy = useCollabStore((state) => state.destroy);
  const highlightedNodeId = useCollabStore((state) => state.highlightedNodeId);

  const addXP = useProgressStore((state) => state.addXP);

  useEffect(() => {
    collabInitialize();
    return () => {
      collabDestroy();
    };
  }, [collabDestroy, collabInitialize]);

  useEffect(() => {
    if (!initialScene) return;

    const next = sanitizeScenePayload(initialScene);
    setNodes(next.nodes);
    setEdges(next.edges);
  }, [initialScene, setEdges, setNodes]);

  const onApplyVariant = useCallback(
    (nodeId: string, config: InfraNode["data"]["config"]) => {
      setNodes((current) =>
        current.map((node) =>
          node.id === nodeId
            ? { ...node, data: { ...node.data, config } }
            : node
        )
      );
    },
    [setNodes]
  );

  const renderedNodes = useMemo(
    () =>
      deferredNodes.map((node) => {
        const metrics = deriveCapacityMetrics(node.data.config);
        return {
          ...node,
          data: {
            ...node.data,
            highlighted: highlightedNodeId === node.id,
            onOpenConfig: setActiveNodeId,
            onHighlightNode: highlightNode,
            connectedEdgeCount: edgeCountMap.get(node.id) ?? 0,
            throughput: metrics.throughput,
            latency: metrics.latency,
            reliability: metrics.reliability,
            onApplyVariant
          }
        };
      }),
    [deferredNodes, highlightNode, highlightedNodeId, edgeCountMap, onApplyVariant]
  );

  const renderedEdges = useMemo(
    () =>
      deferredEdges.map((edge) => {
        const src = deferredNodes.find((n) => n.id === edge.source);
        const tgt = deferredNodes.find((n) => n.id === edge.target);
        return {
          ...edge,
          type: "scenario",
          data: {
            ...edge.data,
            sourceType: src?.type,
            targetType: tgt?.type
          }
        };
      }),
    [deferredEdges, deferredNodes]
  );

  const scenePayload = useMemo(
    () =>
      sanitizeScenePayload({
        nodes: deferredNodes,
        edges: deferredEdges
      }),
    [deferredEdges, deferredNodes]
  );

  const deferredScenePayload = useDeferredValue(scenePayload);

  useEffect(() => {
    onSceneChange?.(deferredScenePayload);
  }, [deferredScenePayload, onSceneChange]);

  const activeNode = useMemo(
    () => renderedNodes.find((node) => node.id === activeNodeId) ?? null,
    [activeNodeId, renderedNodes]
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      if (readOnly) return;
      const src = deferredNodes.find((n) => n.id === connection.source);
      const tgt = deferredNodes.find((n) => n.id === connection.target);
      const validation = validateConnection(src?.type, tgt?.type);
      if (!validation.allowed) {
        setBlockedToast(validation.reason ?? "Connection not allowed.");
        window.setTimeout(() => setBlockedToast(null), 3000);
        return;
      }
      setEdges((current) =>
        addEdge(
          {
            ...connection,
            id: `edge-${connection.source ?? "src"}-${connection.target ?? "dst"}-${Date.now()}`,
            animated: true
          },
          current
        )
      );
      void addXP(25, "Connected infrastructure nodes");
    },
    [addXP, deferredNodes, readOnly, setEdges]
  );

  const applyConfig = useCallback(
    (nodeId: string, nextData: InfraNode["data"]) => {
      setNodes((current) =>
        current.map((node) =>
          node.id === nodeId
            ? {
                ...node,
                data: nextData
              }
            : node
        )
      );

      setActiveNodeId(null);
      void addXP(40, "Optimized simulation node configuration");
    },
    [addXP, setNodes]
  );

  return (
    <div className={`relative ${className ?? "h-[70vh] w-full rounded-xl border border-slate-700 bg-slate-950/70"}`}>
      <ReactFlow<InfraNode, InfraEdge>
        fitView
        nodes={renderedNodes}
        edges={renderedEdges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodeClick={(_, node) => {
          highlightNode(node.id);
        }}
        onPaneClick={() => {
          clearHighlight();
        }}
        panOnDrag
        zoomOnScroll
        nodesDraggable={!readOnly}
        nodesConnectable={!readOnly}
        elementsSelectable
        {...(readOnly
          ? {}
          : {
              onNodesChange,
              onEdgesChange,
              onConnect
            })}
      >
        <Background gap={16} size={1} color="#334155" />
        <MiniMap
          zoomable
          pannable
          maskColor="rgba(15,23,42,0.72)"
          className="!bg-slate-900"
          style={{
            border: "1px solid rgba(148,163,184,0.18)",
            borderRadius: "10px",
            boxShadow: "0 4px 16px rgba(0,0,0,0.45)"
          }}
        />
        <Controls
          showFitView
          showInteractive
          className="!bg-slate-900"
          style={{
            border: "1px solid rgba(148,163,184,0.18)",
            borderRadius: "10px",
            boxShadow: "0 4px 16px rgba(0,0,0,0.45)",
            overflow: "hidden"
          }}
        />
      </ReactFlow>

      <ConfigPanel open={Boolean(activeNodeId)} node={activeNode} onClose={() => setActiveNodeId(null)} onApply={applyConfig} />

      {blockedToast && (
        <div className="pointer-events-none absolute bottom-16 left-1/2 z-50 -translate-x-1/2">
          <div className="rounded-lg border border-rose-500/40 bg-slate-900/95 px-4 py-2 text-sm text-rose-300 shadow-xl backdrop-blur-sm">
            {blockedToast}
          </div>
        </div>
      )}
    </div>
  );
}

export const InteractiveCanvas = memo(function InteractiveCanvas(props: InteractiveCanvasProps) {
  return (
    <ReactFlowProvider>
      <InteractiveCanvasInner {...props} />
    </ReactFlowProvider>
  );
});
