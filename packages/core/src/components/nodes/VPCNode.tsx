import { memo } from "react";
import { Network } from "lucide-react";
import type { NodeProps } from "@xyflow/react";
import { InfraNodeCard } from "./InfraNodeCard";

export const VPCNode = memo(function VPCNode(props: NodeProps) {
  return <InfraNodeCard {...props} icon={Network} nodeType="vpc" />;
});
