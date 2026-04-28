import { memo } from "react";
import { Server } from "lucide-react";
import type { NodeProps } from "@xyflow/react";
import { InfraNodeCard } from "./InfraNodeCard";

export const EC2Node = memo(function EC2Node(props: NodeProps) {
  return <InfraNodeCard {...props} icon={Server} nodeType="ec2" />;
});
