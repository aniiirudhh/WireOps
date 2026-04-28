import { memo } from "react";
import { Zap } from "lucide-react";
import type { NodeProps } from "@xyflow/react";
import { InfraNodeCard } from "./InfraNodeCard";

export const LambdaNode = memo(function LambdaNode(props: NodeProps) {
  return <InfraNodeCard {...props} icon={Zap} nodeType="lambda" />;
});
