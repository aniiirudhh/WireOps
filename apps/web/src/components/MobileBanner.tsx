import { memo, useState } from "react";
import { Monitor, X } from "lucide-react";

export const MobileBanner = memo(function MobileBanner() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="flex items-center justify-between gap-3 border-b border-amber-500/20 bg-amber-500/10 px-4 py-2 md:hidden">
      <div className="flex items-center gap-2 text-xs text-amber-200">
        <Monitor className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Canvas is view-only on small screens — pan and zoom to explore; switch to a larger screen to edit.</span>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="shrink-0 rounded p-0.5 text-amber-300/70 hover:text-amber-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label="Dismiss mobile banner"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
});
