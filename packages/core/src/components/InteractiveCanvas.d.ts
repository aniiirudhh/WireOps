import "@xyflow/react/dist/style.css";
import { type ScenePayload } from "../types/simulation";
export interface InteractiveCanvasProps {
    initialScene?: ScenePayload;
    className?: string;
    readOnly?: boolean;
    onSceneChange?: (scene: ScenePayload) => void;
}
export declare const InteractiveCanvas: import("react").NamedExoticComponent<InteractiveCanvasProps>;
//# sourceMappingURL=InteractiveCanvas.d.ts.map