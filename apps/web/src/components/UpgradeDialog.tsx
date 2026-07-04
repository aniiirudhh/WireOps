import { useEffect, useState } from "react";
import { Award, Crown, Loader2, Route } from "lucide-react";
import { useAuthStore } from "@wireops/core";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { requestCheckout } from "@/lib/billing";

interface UpgradeDialogProps {
  open: boolean;
  onClose: () => void;
  /** Opens the existing auth flow (AuthChoiceModal). Shown to guests instead of checkout. */
  onRequestSignIn?: (() => void) | undefined;
}

type CheckoutUiState =
  | { kind: "idle" }
  | { kind: "busy" }
  | { kind: "needsSignIn" }
  | { kind: "unavailable" }
  | { kind: "error" };

/**
 * Pro upsell surface (Task 4.8). Purely presentational: the checkout session
 * is created server-side and entitlement is enforced server-side — this
 * dialog never gates content on its own.
 */
export function UpgradeDialog({ open, onClose, onRequestSignIn }: UpgradeDialogProps) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const username = useAuthStore((s) => s.username);
  const isSignedIn = isAuthenticated && username !== "guest";

  const [state, setState] = useState<CheckoutUiState>({ kind: "idle" });

  useEffect(() => {
    if (open) setState({ kind: "idle" });
  }, [open]);

  const handleCheckout = async () => {
    if (state.kind === "busy") return;
    setState({ kind: "busy" });
    const result = await requestCheckout();
    if (result.status === "redirect") {
      window.location.assign(result.checkoutUrl);
      return;
    }
    if (result.status === "unauthenticated") {
      setState({ kind: "needsSignIn" });
      return;
    }
    if (result.status === "unavailable") {
      setState({ kind: "unavailable" });
      return;
    }
    setState({ kind: "error" });
  };

  const handleSignIn = () => {
    onClose();
    onRequestSignIn?.();
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-w-md">
        <DialogTitle className="flex items-center gap-2">
          <Crown className="h-5 w-5 text-primary" aria-hidden="true" /> WireOps Pro
        </DialogTitle>
        <DialogDescription>
          Unlock the full library and prove what you build.
        </DialogDescription>

        <ul className="mt-2 space-y-2">
          <li className="flex items-start gap-2 text-sm text-foreground">
            <Route className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <span>
              Advanced scenario tracks — multi-region failover, production-grade
              architectures and more.
            </span>
          </li>
          <li className="flex items-start gap-2 text-sm text-foreground">
            <Award className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <span>Shareable, verifiable completion certificates.</span>
          </li>
        </ul>

        <p className="mt-3 text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">~$9/mo</span> — cancel anytime.
        </p>

        {isSignedIn && state.kind !== "needsSignIn" ? (
          <button
            type="button"
            className="chip mt-3"
            onClick={() => void handleCheckout()}
            disabled={state.kind === "busy"}
          >
            {state.kind === "busy" ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> Opening checkout…
              </>
            ) : (
              <>
                <Crown className="h-3.5 w-3.5" aria-hidden="true" /> Upgrade with Dodo
              </>
            )}
          </button>
        ) : (
          <div className="mt-3 space-y-2">
            <p className="text-sm text-muted-foreground">
              Sign in to upgrade — your progress stays on this device either way.
            </p>
            {onRequestSignIn && (
              <button type="button" className="chip" onClick={handleSignIn}>
                Sign in
              </button>
            )}
          </div>
        )}

        {state.kind === "unavailable" && (
          <p role="status" className="mt-3 text-xs text-muted-foreground">
            Billing is not available yet. Please check back soon.
          </p>
        )}
        {state.kind === "error" && (
          <p role="alert" className="mt-3 text-xs text-destructive">
            Could not start checkout. Please try again.
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}
