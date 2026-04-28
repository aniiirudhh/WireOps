import { memo } from "react";
import { Archive } from "lucide-react";
import type { NodeProps } from "@xyflow/react";
import { InfraNodeCard } from "./InfraNodeCard";

export const S3Node = memo(function S3Node(props: NodeProps) {
  return <InfraNodeCard {...props} icon={Archive} nodeType="s3" />;
});
