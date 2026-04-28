import { memo } from "react";
import { Gauge } from "lucide-react";
import type { NodeProps } from "@xyflow/react";
import { InfraNodeCard } from "./InfraNodeCard";

export const RedisNode = memo(function RedisNode(props: NodeProps) {
  return <InfraNodeCard {...props} icon={Gauge} nodeType="redis" />;
});
