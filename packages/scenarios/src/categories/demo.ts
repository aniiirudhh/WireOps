import type { ScenarioCard } from "../types";
import type { ScenarioSuccessCriteria, ObjectiveResolverFn } from "@wireops/core";

export const demoScenarios: ScenarioCard[] = [
  {
    id: "canvas-demo",
    title: "Interactive Canvas Demo",
    description: "Learn the basics: connect nodes, explore config sliders, then Validate to complete.",
    xpReward: 50,
    category: "cloud",
    hidden: true,
    objectives: [
      { id: "connect-nodes", label: "Connect all three nodes" },
      { id: "set-cpu", label: "Reach 94%+ uptime by connecting nodes correctly" }
    ],
    hints: [
      { id: "canvas-demo-hint-1", text: "Drag the edge handle from one node to another to connect them." },
      { id: "canvas-demo-hint-2", text: "Double-click a node to open its config panel and adjust settings." },
      { id: "canvas-demo-hint-3", text: "Use the Validate button in the right panel to check your work." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "ec2", "rds"],
      minimumConnectionCoverage: 0.66
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "connect-nodes": ctx.connectionCoverage >= 0.66,
      "set-cpu": ctx.hasRequiredNodeTypes && ctx.uptime >= 94
    })) as ObjectiveResolverFn,
    scene: {
      nodes: [
        {
          id: "demo-vpc",
          type: "vpc",
          position: { x: 80, y: 200 },
          data: {
            label: "VPC",
            description: "Base network",
            config: { cpu: 2, ram: 4, cost: 30 }
          }
        },
        {
          id: "demo-ec2",
          type: "ec2",
          position: { x: 340, y: 120 },
          data: {
            label: "EC2 App",
            description: "Application server",
            config: { cpu: 2, ram: 8, cost: 60 }
          }
        },
        {
          id: "demo-rds",
          type: "rds",
          position: { x: 340, y: 300 },
          data: {
            label: "RDS",
            description: "Database",
            config: { cpu: 2, ram: 8, cost: 80 }
          }
        }
      ],
      // Nodes are pre-placed but NOT connected — user must wire them
      edges: []
    }
  }
];
