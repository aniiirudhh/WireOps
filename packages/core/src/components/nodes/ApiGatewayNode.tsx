import { memo } from "react";
import { Waypoints } from "lucide-react";
import type { NodeProps } from "@xyflow/react";
import { InfraNodeCard } from "./InfraNodeCard";

export const ApiGatewayNode = memo(function ApiGatewayNode(props: NodeProps) {
  return <InfraNodeCard {...props} icon={Waypoints} nodeType="apigateway" />;
});
