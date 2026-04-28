import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { z } from "zod";

const collabMessageSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("highlight"),
    tabId: z.string(),
    nodeId: z.string(),
    emittedAt: z.number()
  }),
  z.object({
    type: z.literal("clear"),
    tabId: z.string(),
    emittedAt: z.number()
  })
]);

type CollabMessage = z.infer<typeof collabMessageSchema>;

interface CollabState {
  tabId: string;
  channelName: string;
  highlightedNodeId: string | null;
  isConnected: boolean;
  lastEventAt: number;
  initialize: (channelName?: string) => void;
  highlightNode: (nodeId: string) => void;
  clearHighlight: () => void;
  destroy: () => void;
}

let channelRef: BroadcastChannel | null = null;

function makeTabId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function supportsBroadcastChannel(): boolean {
  return typeof window !== "undefined" && "BroadcastChannel" in window;
}

function postMessageSafely(message: CollabMessage): void {
  if (!channelRef) return;
  channelRef.postMessage(message);
}

export const useCollabStore = create<CollabState>()(
  devtools(
    (set, get) => ({
      tabId: makeTabId(),
      channelName: "wireops-collab",
      highlightedNodeId: null,
      isConnected: false,
      lastEventAt: 0,
      initialize: (channelName = "wireops-collab") => {
        if (!supportsBroadcastChannel()) {
          set({ isConnected: false, channelName }, false, "collab/initialize:unsupported");
          return;
        }

        if (channelRef) {
          set({ isConnected: true, channelName }, false, "collab/initialize:existing");
          return;
        }

        channelRef = new BroadcastChannel(channelName);

        channelRef.onmessage = (event: MessageEvent<unknown>) => {
          const parsed = collabMessageSchema.safeParse(event.data);
          if (!parsed.success) return;

          if (parsed.data.tabId === get().tabId) {
            return;
          }

          if (parsed.data.type === "highlight") {
            set(
              {
                highlightedNodeId: parsed.data.nodeId,
                lastEventAt: parsed.data.emittedAt,
                isConnected: true,
                channelName
              },
              false,
              "collab/onHighlight"
            );
          } else {
            set(
              {
                highlightedNodeId: null,
                lastEventAt: parsed.data.emittedAt,
                isConnected: true,
                channelName
              },
              false,
              "collab/onClear"
            );
          }
        };

        set({ isConnected: true, channelName }, false, "collab/initialize:new");
      },
      highlightNode: (nodeId) => {
        const tabId = get().tabId;
        const emittedAt = Date.now();

        set({ highlightedNodeId: nodeId, lastEventAt: emittedAt }, false, "collab/highlightNode");

        postMessageSafely({
          type: "highlight",
          tabId,
          nodeId,
          emittedAt
        });
      },
      clearHighlight: () => {
        const tabId = get().tabId;
        const emittedAt = Date.now();

        set({ highlightedNodeId: null, lastEventAt: emittedAt }, false, "collab/clearHighlight");

        postMessageSafely({
          type: "clear",
          tabId,
          emittedAt
        });
      },
      destroy: () => {
        if (channelRef) {
          channelRef.close();
          channelRef = null;
        }

        set(
          {
            isConnected: false,
            highlightedNodeId: null
          },
          false,
          "collab/destroy"
        );
      }
    }),
    {
      name: "wireops-collab-store"
    }
  )
);
