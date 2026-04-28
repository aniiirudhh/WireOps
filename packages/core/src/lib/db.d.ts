import Dexie, { type Table } from "dexie";
import type { SavedCanvasRecord } from "../types/simulation";
export interface XPEventRecord {
    id?: number;
    delta: number;
    reason: string;
    createdAt: number;
}
declare class DevSimDexie extends Dexie {
    xpEvents: Table<XPEventRecord, number>;
    savedCanvases: Table<SavedCanvasRecord, string>;
    constructor();
}
export declare const devSimDb: DevSimDexie;
export {};
//# sourceMappingURL=db.d.ts.map