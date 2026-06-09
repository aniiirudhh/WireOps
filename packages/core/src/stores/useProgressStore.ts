import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import { devSimDb } from "../lib/db";
import { getActiveSyncAdapter } from "../lib/syncAdapter";
import { useAuditStore } from "./useAuditStore";
import { saveCanvasSchema } from "../schemas/simulationSchemas";
import {
  resolveLevelByXp,
  sanitizeScenePayload,
  type LevelLabel,
  type SavedCanvasRecord,
  type ScenePayload
} from "../types/simulation";

interface ProgressState {
  xp: number;
  level: LevelLabel;
  savedCanvases: SavedCanvasRecord[];
  hydrated: boolean;
  isSyncing: boolean;
  hydrate: () => Promise<void>;
  addXP: (delta: number, reason: string) => Promise<void>;
  awardScenarioXP: (input: { baseXp: number; autoRetrainBonus?: boolean; reason: string }) => Promise<number>;
  saveCanvas: (input: { id: string; name: string; payload: ScenePayload }) => Promise<void>;
  deleteCanvas: (id: string) => Promise<void>;
  loadCanvas: (id: string) => Promise<ScenePayload | null>;
  clearProgress: () => Promise<void>;
}

async function computeTotalXp(): Promise<number> {
  const events = await devSimDb.xpEvents.toArray();
  return events.reduce((sum, event) => sum + event.delta, 0);
}

async function fetchSavedCanvases(): Promise<SavedCanvasRecord[]> {
  return devSimDb.savedCanvases.orderBy("updatedAt").reverse().toArray();
}

export const useProgressStore = create<ProgressState>()(
  devtools(
    persist(
      (set, get) => ({
        xp: 0,
        level: "Developer",
        savedCanvases: [],
        hydrated: false,
        isSyncing: false,
        hydrate: async () => {
          set({ isSyncing: true }, false, "progress/hydrate:start");

          const [xp, savedCanvases] = await Promise.all([computeTotalXp(), fetchSavedCanvases()]);

          set(
            {
              xp,
              level: resolveLevelByXp(xp),
              savedCanvases,
              hydrated: true,
              isSyncing: false
            },
            false,
            "progress/hydrate:done"
          );

          try {
            const { adapter, username } = getActiveSyncAdapter();
            if (!username) return;

            const [remoteXP, remoteCanvases] = await Promise.all([
              adapter.pullXPEvents(username),
              adapter.pullSavedCanvases(username)
            ]);

            if (remoteXP.length > 0) {
              const localEvents = await devSimDb.xpEvents.toArray();
              const localReasonSet = new Set(localEvents.map((e) => `${e.delta}:${e.reason}:${e.createdAt}`));
              for (const remote of remoteXP) {
                const ts = new Date(remote.created_at).getTime();
                const key = `${remote.delta}:${remote.reason}:${ts}`;
                if (!localReasonSet.has(key)) {
                  await devSimDb.xpEvents.add({ delta: remote.delta, reason: remote.reason, createdAt: ts });
                }
              }
            }

            if (remoteCanvases.length > 0) {
              const localMap = new Map(savedCanvases.map((c) => [c.id, c]));
              for (const remote of remoteCanvases) {
                const local = localMap.get(remote.id);
                const remoteTs = new Date(remote.updated_at).getTime();
                if (!local || remoteTs > local.updatedAt) {
                  await devSimDb.savedCanvases.put({
                    id: remote.id,
                    name: remote.name,
                    payload: sanitizeScenePayload(remote.payload as ScenePayload),
                    updatedAt: remoteTs
                  });
                }
              }
            }

            const [mergedXp, mergedCanvases] = await Promise.all([computeTotalXp(), fetchSavedCanvases()]);
            set(
              { xp: mergedXp, level: resolveLevelByXp(mergedXp), savedCanvases: mergedCanvases },
              false,
              "progress/hydrate:merged"
            );
          } catch {}
        },
        addXP: async (delta, reason) => {
          await devSimDb.xpEvents.add({
            delta,
            reason,
            createdAt: Date.now()
          });

          const xp = get().xp + delta;

          set(
            {
              xp,
              level: resolveLevelByXp(xp)
            },
            false,
            "progress/addXP"
          );

          try {
            const { adapter, username } = getActiveSyncAdapter();
            if (username) {
              useAuditStore.getState().record({ username, action: "xp_award", details: `+${delta} ${reason}` });
              void adapter.pushXPEvent(username, delta, reason);
            }
          } catch {}
        },
        awardScenarioXP: async ({ baseXp, autoRetrainBonus = false, reason }) => {
          const totalXp = baseXp + (autoRetrainBonus ? 75 : 0);

          await get().addXP(totalXp, reason);

          return totalXp;
        },
        saveCanvas: async ({ id, name, payload }) => {
          const record: SavedCanvasRecord = {
            id,
            name,
            payload: sanitizeScenePayload(payload),
            updatedAt: Date.now()
          };

          const validated = saveCanvasSchema.safeParse(record);
          if (!validated.success) {
            throw new Error("Invalid canvas payload");
          }

          // Optimistic update: reflect the save in UI immediately, then persist.
          // On Dexie failure, roll back to the previous list and rethrow.
          const previous = get().savedCanvases;
          const optimistic = [record, ...previous.filter((c) => c.id !== record.id)].sort(
            (a, b) => b.updatedAt - a.updatedAt
          );
          set({ savedCanvases: optimistic }, false, "progress/saveCanvas:optimistic");

          try {
            await devSimDb.savedCanvases.put(record);
            const savedCanvases = await fetchSavedCanvases();
            set({ savedCanvases }, false, "progress/saveCanvas");
          } catch (error) {
            set({ savedCanvases: previous }, false, "progress/saveCanvas:revert");
            throw error instanceof Error ? error : new Error("Failed to save canvas");
          }

          try {
            const { adapter, username } = getActiveSyncAdapter();
            if (username) {
              void adapter.pushSavedCanvas(username, {
                id: record.id,
                name: record.name,
                payload: record.payload,
                updated_at: new Date(record.updatedAt).toISOString()
              });
            }
          } catch {}
        },
        deleteCanvas: async (id) => {
          await devSimDb.savedCanvases.delete(id);
          const savedCanvases = await fetchSavedCanvases();
          set({ savedCanvases }, false, "progress/deleteCanvas");

          try {
            const { adapter, username } = getActiveSyncAdapter();
            if (username) {
              void adapter.deleteSavedCanvas(username, id);
            }
          } catch {}
        },
        loadCanvas: async (id) => {
          const canvas = await devSimDb.savedCanvases.get(id);
          if (!canvas) return null;
          return sanitizeScenePayload(canvas.payload);
        },
        clearProgress: async () => {
          await Promise.all([devSimDb.xpEvents.clear(), devSimDb.savedCanvases.clear()]);
          set(
            {
              xp: 0,
              level: "Developer",
              savedCanvases: []
            },
            false,
            "progress/clearProgress"
          );
        }
      }),
      {
        name: "wireops-progress",
        partialize: (state) => ({
          xp: state.xp,
          level: state.level
        }),
        // Harden against tampered/corrupt localStorage: clamp xp to a finite
        // non-negative integer and recompute level from it (never trust persisted level).
        merge: (persisted, current) => {
          const raw = (persisted as Partial<ProgressState> | undefined)?.xp;
          const safeXp =
            typeof raw === "number" && Number.isFinite(raw) && raw >= 0 ? Math.floor(raw) : 0;
          return {
            ...current,
            xp: safeXp,
            level: resolveLevelByXp(safeXp)
          };
        }
      }
    ),
    {
      name: "wireops-progress-store"
    }
  )
);
