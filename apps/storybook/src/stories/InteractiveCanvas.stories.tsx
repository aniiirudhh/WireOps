import type { Meta, StoryObj } from "@storybook/react";
import { InteractiveCanvas, type ScenePayload } from "@wireops/core";

const storyScene: ScenePayload = {
  nodes: [
    {
      id: "s-vpc",
      type: "vpc",
      position: { x: 80, y: 210 },
      data: {
        label: "Story VPC",
        description: "Isolated network tier",
        config: { cpu: 2, ram: 8, cost: 45 }
      }
    },
    {
      id: "s-lb",
      type: "lb",
      position: { x: 320, y: 210 },
      data: {
        label: "Story LB",
        description: "L7 balancing",
        config: { cpu: 2, ram: 6, cost: 75 }
      }
    },
    {
      id: "s-ec2",
      type: "ec2",
      position: { x: 560, y: 135 },
      data: {
        label: "Story EC2",
        description: "App compute",
        config: { cpu: 6, ram: 24, cost: 290 }
      }
    },
    {
      id: "s-rds",
      type: "rds",
      position: { x: 560, y: 290 },
      data: {
        label: "Story RDS",
        description: "Durable storage",
        config: { cpu: 8, ram: 32, cost: 420 }
      }
    }
  ],
  edges: [
    { id: "se-1", source: "s-vpc", target: "s-lb", animated: true },
    { id: "se-2", source: "s-lb", target: "s-ec2", animated: true },
    { id: "se-3", source: "s-ec2", target: "s-rds", animated: true }
  ]
};

const meta = {
  title: "Core/InteractiveCanvas",
  component: InteractiveCanvas,
  tags: ["autodocs"],
  args: {
    initialScene: storyScene,
    className: "h-[75vh] w-full rounded-xl border border-slate-700/80 bg-slate-950/70"
  },
  render: (args) => (
    <div style={{ padding: 24 }}>
      <InteractiveCanvas {...args} />
    </div>
  )
} satisfies Meta<typeof InteractiveCanvas>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReadOnly: Story = {
  args: {
    readOnly: true
  }
};
