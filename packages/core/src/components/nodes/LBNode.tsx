import { memo } from "react";
import { GitBranch } from "lucide-react";
import type { NodeProps } from "@xyflow/react";
import { InfraNodeCard } from "./InfraNodeCard";

export const LBNode = memo(function LBNode(props: NodeProps) {
  return <InfraNodeCard {...props} icon={GitBranch} nodeType="lb" />;
});
