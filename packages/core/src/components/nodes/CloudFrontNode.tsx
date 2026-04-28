import { memo } from "react";
import { Globe } from "lucide-react";
import type { NodeProps } from "@xyflow/react";
import { InfraNodeCard } from "./InfraNodeCard";

export const CloudFrontNode = memo(function CloudFrontNode(props: NodeProps) {
  return <InfraNodeCard {...props} icon={Globe} nodeType="cloudfront" />;
});
