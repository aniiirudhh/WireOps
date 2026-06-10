import { useEffect, useState } from "react";
import { RefreshCw, X } from "lucide-react";
import { applyUpdate, subscribeToSwWaiting } from "@/lib/swUpdate";

/* Non-blocking banner shown when a new service-worker version is waiting.
   Reload happens only on explicit user action. */
export function SwUpdateBanner() {
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => subscribeToSwWaiting((worker) => setWaiting(worker)), []);

  if (!waiting || dismissed) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 z-[100] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-xl border border-border/60 bg-background/80 px-4 py-3 shadow-lg backdrop-blur-md"
    >
      <p className="flex-1 text-sm text-foreground">A new version is available</p>
      <button
        type="button"
        onClick={() => applyUpdate(waiting)}
        className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
        Reload
      </button>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss update notification"
        className="rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
