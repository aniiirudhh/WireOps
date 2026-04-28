import type { InfraNode } from "../types/simulation";
export interface ConfigPanelProps {
    open: boolean;
    node: InfraNode | null;
    onClose: () => void;
    onApply: (nodeId: string, nextData: InfraNode["data"]) => void;
}
export declare function ConfigPanel({ open, node, onClose, onApply }: ConfigPanelProps): import("react/jsx-runtime").JSX.Element;
//# sourceMappingURL=ConfigPanel.d.ts.map