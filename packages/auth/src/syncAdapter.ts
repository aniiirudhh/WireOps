import type { SupabaseClient } from "@supabase/supabase-js";

interface XPEventRemote {
  id: number;
  delta: number;
  reason: string;
  created_at: string;
}

interface SavedCanvasRemote {
  id: string;
  name: string;
  payload: unknown;
  updated_at: string;
}

interface SyncAdapter {
  pushXPEvent(username: string, delta: number, reason: string): Promise<void>;
  pullXPEvents(username: string): Promise<XPEventRemote[]>;
  pushSavedCanvas(username: string, canvas: SavedCanvasRemote): Promise<void>;
  pullSavedCanvases(username: string): Promise<SavedCanvasRemote[]>;
  deleteSavedCanvas(username: string, canvasId: string): Promise<void>;
}

export function createSupabaseSyncAdapter(client: SupabaseClient): SyncAdapter {
  return {
    async pushXPEvent(username, delta, reason) {
      await client
        .from("xp_events")
        .insert({ username, delta, reason, created_at: new Date().toISOString() });
    },

    async pullXPEvents(username) {
      const { data } = await client
        .from("xp_events")
        .select("id, delta, reason, created_at")
        .eq("username", username)
        .order("created_at", { ascending: true });
      return (data ?? []) as XPEventRemote[];
    },

    async pushSavedCanvas(username, canvas) {
      await client
        .from("saved_canvases")
        .upsert(
          {
            id: canvas.id,
            username,
            name: canvas.name,
            payload: canvas.payload,
            updated_at: canvas.updated_at
          },
          { onConflict: "id,username" }
        );
    },

    async pullSavedCanvases(username) {
      const { data } = await client
        .from("saved_canvases")
        .select("id, name, payload, updated_at")
        .eq("username", username)
        .order("updated_at", { ascending: false });
      return (data ?? []) as SavedCanvasRemote[];
    },

    async deleteSavedCanvas(username, canvasId) {
      await client
        .from("saved_canvases")
        .delete()
        .eq("id", canvasId)
        .eq("username", username);
    }
  };
}
