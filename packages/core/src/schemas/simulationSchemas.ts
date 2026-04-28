import { z } from "zod";
import { INFRA_NODE_TYPES, ROLE_VALUES } from "../types/simulation";

export const userRoleSchema = z.enum(ROLE_VALUES);

export const loginPayloadSchema = z.object({
  username: z.string().trim().min(2).max(32),
  role: userRoleSchema
});

export const nodeConfigSchema = z.object({
  cpu: z.number().int().min(1).max(64),
  ram: z.number().int().min(1).max(256),
  cost: z.number().min(0).max(5000)
});

export const infraNodeDataSchema = z.object({
  label: z.string().min(1).max(64),
  description: z.string().min(1).max(200),
  config: nodeConfigSchema
}).passthrough();

export const scenarioObjectiveSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1).max(120),
  completed: z.boolean()
});

export const scenarioHintSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1).max(240)
});

export const scenarioSuccessCriteriaSchema = z.object({
  // Legacy metric-threshold fields
  minimumAccuracy: z.number().min(0).max(1).optional(),
  minimumF1: z.number().min(0).max(1).optional(),
  maximumDrift: z.number().min(0).max(100).optional(),
  maximumLatency: z.number().min(0).optional(),
  minimumUptime: z.number().min(0).max(100).optional(),
  maximumTotalCost: z.number().min(0).optional(),
  minimumConnectionCoverage: z.number().min(0).max(1).optional(),
  requiresDeployment: z.boolean().optional(),
  requiredNodeTypes: z.array(z.enum(INFRA_NODE_TYPES)).optional(),
  // Structural criteria (new)
  requiredEdges: z.array(z.object({ from: z.string(), to: z.string() })).optional(),
  requiredNodes: z.array(z.object({ type: z.string(), zone: z.string().optional() })).optional(),
  sliderRanges: z.record(z.string(), z.object({ min: z.number(), max: z.number() })).optional(),
  dndCorrectPlacements: z.record(z.string(), z.string()).optional(),
  quizCorrectAnswers: z.record(z.string(), z.string()).optional()
  // Note: `custom` is a function and cannot be validated by Zod — excluded intentionally
});

export const scenarioDefinitionSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(120),
  objectives: z.array(scenarioObjectiveSchema).min(1),
  hints: z.array(scenarioHintSchema),
  successCriteria: scenarioSuccessCriteriaSchema
});

export const scenarioValidationResultSchema = z.object({
  isValid: z.boolean(),
  completedObjectiveIds: z.array(z.string()),
  xpAwarded: z.number().int().min(0),
  feedback: z.array(z.string()),
  criteria: z.array(
    z.object({
      id: z.string().min(1),
      label: z.string().min(1),
      passed: z.boolean(),
      actual: z.union([z.number(), z.boolean()]),
      target: z.union([z.number(), z.boolean()]),
      operator: z.enum([">=", "<=", "="])
    })
  )
});

export const serializableNodeSchema = z
  .object({
    id: z.string().min(1),
    type: z.enum(INFRA_NODE_TYPES),
    position: z.object({
      x: z.number(),
      y: z.number()
    }),
    data: infraNodeDataSchema
  })
  .passthrough();

export const serializableEdgeSchema = z
  .object({
    id: z.string().min(1),
    source: z.string().min(1),
    target: z.string().min(1)
  })
  .passthrough();

export const scenePayloadSchema = z.object({
  nodes: z.array(serializableNodeSchema),
  edges: z.array(serializableEdgeSchema)
});

export const saveCanvasSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(80),
  payload: scenePayloadSchema,
  updatedAt: z.number().int().positive()
});

export type LoginPayload = z.infer<typeof loginPayloadSchema>;
export type NodeConfigInput = z.infer<typeof nodeConfigSchema>;
