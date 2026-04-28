import { z } from "zod";
export declare const userRoleSchema: z.ZodEnum<{
    Developer: "Developer";
    Reviewer: "Reviewer";
    Admin: "Admin";
}>;
export declare const loginPayloadSchema: z.ZodObject<{
    username: z.ZodString;
    role: z.ZodEnum<{
        Developer: "Developer";
        Reviewer: "Reviewer";
        Admin: "Admin";
    }>;
}, z.core.$strip>;
export declare const nodeConfigSchema: z.ZodObject<{
    cpu: z.ZodNumber;
    ram: z.ZodNumber;
    cost: z.ZodNumber;
}, z.core.$strip>;
export declare const infraNodeDataSchema: z.ZodObject<{
    label: z.ZodString;
    description: z.ZodString;
    config: z.ZodObject<{
        cpu: z.ZodNumber;
        ram: z.ZodNumber;
        cost: z.ZodNumber;
    }, z.core.$strip>;
}, z.core.$loose>;
export declare const scenarioObjectiveSchema: z.ZodObject<{
    id: z.ZodString;
    label: z.ZodString;
    completed: z.ZodBoolean;
}, z.core.$strip>;
export declare const scenarioHintSchema: z.ZodObject<{
    id: z.ZodString;
    text: z.ZodString;
}, z.core.$strip>;
export declare const scenarioSuccessCriteriaSchema: z.ZodObject<{
    minimumAccuracy: z.ZodOptional<z.ZodNumber>;
    minimumF1: z.ZodOptional<z.ZodNumber>;
    maximumDrift: z.ZodOptional<z.ZodNumber>;
    maximumLatency: z.ZodOptional<z.ZodNumber>;
    minimumUptime: z.ZodOptional<z.ZodNumber>;
    maximumTotalCost: z.ZodOptional<z.ZodNumber>;
    minimumConnectionCoverage: z.ZodOptional<z.ZodNumber>;
    requiresDeployment: z.ZodOptional<z.ZodBoolean>;
    requiredNodeTypes: z.ZodOptional<z.ZodArray<z.ZodEnum<{
        ec2: "ec2";
        rds: "rds";
        lb: "lb";
        vpc: "vpc";
        datasetFetcher: "datasetFetcher";
        modelTrainer: "modelTrainer";
        evaluator: "evaluator";
        mlopsDeployer: "mlopsDeployer";
        monitor: "monitor";
    }>>>;
}, z.core.$strip>;
export declare const scenarioDefinitionSchema: z.ZodObject<{
    id: z.ZodEnum<{
        "basic-deployment": "basic-deployment";
        "high-availability": "high-availability";
        "cost-optimization": "cost-optimization";
        "sentiment-analysis-data-pipeline": "sentiment-analysis-data-pipeline";
        "image-classification-end-to-end-training": "image-classification-end-to-end-training";
        "deploy-and-scale-ml-model": "deploy-and-scale-ml-model";
        "dockerized-service-rollout": "dockerized-service-rollout";
        "kubernetes-horizontal-scaling": "kubernetes-horizontal-scaling";
    }>;
    title: z.ZodString;
    objectives: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        label: z.ZodString;
        completed: z.ZodBoolean;
    }, z.core.$strip>>;
    hints: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        text: z.ZodString;
    }, z.core.$strip>>;
    successCriteria: z.ZodObject<{
        minimumAccuracy: z.ZodOptional<z.ZodNumber>;
        minimumF1: z.ZodOptional<z.ZodNumber>;
        maximumDrift: z.ZodOptional<z.ZodNumber>;
        maximumLatency: z.ZodOptional<z.ZodNumber>;
        minimumUptime: z.ZodOptional<z.ZodNumber>;
        maximumTotalCost: z.ZodOptional<z.ZodNumber>;
        minimumConnectionCoverage: z.ZodOptional<z.ZodNumber>;
        requiresDeployment: z.ZodOptional<z.ZodBoolean>;
        requiredNodeTypes: z.ZodOptional<z.ZodArray<z.ZodEnum<{
            ec2: "ec2";
            rds: "rds";
            lb: "lb";
            vpc: "vpc";
            datasetFetcher: "datasetFetcher";
            modelTrainer: "modelTrainer";
            evaluator: "evaluator";
            mlopsDeployer: "mlopsDeployer";
            monitor: "monitor";
        }>>>;
    }, z.core.$strip>;
}, z.core.$strip>;
export declare const scenarioValidationResultSchema: z.ZodObject<{
    isValid: z.ZodBoolean;
    completedObjectiveIds: z.ZodArray<z.ZodString>;
    xpAwarded: z.ZodNumber;
    feedback: z.ZodArray<z.ZodString>;
    criteria: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        label: z.ZodString;
        passed: z.ZodBoolean;
        actual: z.ZodUnion<readonly [z.ZodNumber, z.ZodBoolean]>;
        target: z.ZodUnion<readonly [z.ZodNumber, z.ZodBoolean]>;
        operator: z.ZodEnum<{
            ">=": ">=";
            "<=": "<=";
            "=": "=";
        }>;
    }, z.core.$strip>>;
}, z.core.$strip>;
export declare const serializableNodeSchema: z.ZodObject<{
    id: z.ZodString;
    type: z.ZodEnum<{
        ec2: "ec2";
        rds: "rds";
        lb: "lb";
        vpc: "vpc";
        datasetFetcher: "datasetFetcher";
        modelTrainer: "modelTrainer";
        evaluator: "evaluator";
        mlopsDeployer: "mlopsDeployer";
        monitor: "monitor";
    }>;
    position: z.ZodObject<{
        x: z.ZodNumber;
        y: z.ZodNumber;
    }, z.core.$strip>;
    data: z.ZodObject<{
        label: z.ZodString;
        description: z.ZodString;
        config: z.ZodObject<{
            cpu: z.ZodNumber;
            ram: z.ZodNumber;
            cost: z.ZodNumber;
        }, z.core.$strip>;
    }, z.core.$loose>;
}, z.core.$loose>;
export declare const serializableEdgeSchema: z.ZodObject<{
    id: z.ZodString;
    source: z.ZodString;
    target: z.ZodString;
}, z.core.$loose>;
export declare const scenePayloadSchema: z.ZodObject<{
    nodes: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        type: z.ZodEnum<{
            ec2: "ec2";
            rds: "rds";
            lb: "lb";
            vpc: "vpc";
            datasetFetcher: "datasetFetcher";
            modelTrainer: "modelTrainer";
            evaluator: "evaluator";
            mlopsDeployer: "mlopsDeployer";
            monitor: "monitor";
        }>;
        position: z.ZodObject<{
            x: z.ZodNumber;
            y: z.ZodNumber;
        }, z.core.$strip>;
        data: z.ZodObject<{
            label: z.ZodString;
            description: z.ZodString;
            config: z.ZodObject<{
                cpu: z.ZodNumber;
                ram: z.ZodNumber;
                cost: z.ZodNumber;
            }, z.core.$strip>;
        }, z.core.$loose>;
    }, z.core.$loose>>;
    edges: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        source: z.ZodString;
        target: z.ZodString;
    }, z.core.$loose>>;
}, z.core.$strip>;
export declare const saveCanvasSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    payload: z.ZodObject<{
        nodes: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            type: z.ZodEnum<{
                ec2: "ec2";
                rds: "rds";
                lb: "lb";
                vpc: "vpc";
                datasetFetcher: "datasetFetcher";
                modelTrainer: "modelTrainer";
                evaluator: "evaluator";
                mlopsDeployer: "mlopsDeployer";
                monitor: "monitor";
            }>;
            position: z.ZodObject<{
                x: z.ZodNumber;
                y: z.ZodNumber;
            }, z.core.$strip>;
            data: z.ZodObject<{
                label: z.ZodString;
                description: z.ZodString;
                config: z.ZodObject<{
                    cpu: z.ZodNumber;
                    ram: z.ZodNumber;
                    cost: z.ZodNumber;
                }, z.core.$strip>;
            }, z.core.$loose>;
        }, z.core.$loose>>;
        edges: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            source: z.ZodString;
            target: z.ZodString;
        }, z.core.$loose>>;
    }, z.core.$strip>;
    updatedAt: z.ZodNumber;
}, z.core.$strip>;
export type LoginPayload = z.infer<typeof loginPayloadSchema>;
export type NodeConfigInput = z.infer<typeof nodeConfigSchema>;
//# sourceMappingURL=simulationSchemas.d.ts.map