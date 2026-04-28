export interface XPEventRemote {
  id: number;
  delta: number;
  reason: string;
  created_at: string;
}

export interface SavedCanvasRemote {
  id: string;
  name: string;
  payload: unknown;
  updated_at: string;
}

export interface SyncAdapter {
  pushXPEvent(username: string, delta: number, reason: string): Promise<void>;
  pullXPEvents(username: string): Promise<XPEventRemote[]>;
  pushSavedCanvas(username: string, canvas: SavedCanvasRemote): Promise<void>;
  pullSavedCanvases(username: string): Promise<SavedCanvasRemote[]>;
  deleteSavedCanvas(username: string, canvasId: string): Promise<void>;
}

export const noopSyncAdapter: SyncAdapter = {
  async pushXPEvent() {},
  async pullXPEvents() { return []; },
  async pushSavedCanvas() {},
  async pullSavedCanvases() { return []; },
  async deleteSavedCanvas() {}
};

let activeSyncAdapter: SyncAdapter = noopSyncAdapter;
let activeUsername: string | null = null;

export function configureSyncAdapter(adapter: SyncAdapter, username: string) {
  activeSyncAdapter = adapter;
  activeUsername = username;
}

export function getActiveSyncAdapter() {
  return { adapter: activeSyncAdapter, username: activeUsername };
}
