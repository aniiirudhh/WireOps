import { memo } from "react";
import { Database } from "lucide-react";
import type { NodeProps } from "@xyflow/react";
import { InfraNodeCard } from "./InfraNodeCard";

export const RDSNode = memo(function RDSNode(props: NodeProps) {
  return <InfraNodeCard {...props} icon={Database} nodeType="rds" />;
});
