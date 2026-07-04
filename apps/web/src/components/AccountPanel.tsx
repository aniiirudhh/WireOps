import { useCallback, useEffect, useState } from "react";
import { CreditCard, Download, ExternalLink, Laptop, LogOut, ShieldAlert, Trash2 } from "lucide-react";
import { getAuthAdapter, type SessionInfo } from "@wireops/auth";
import { useAuthStore } from "@wireops/core";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { buildDodoPortalUrl } from "@/lib/billing";

// Dodo Customer Portal static login URL. Hidden entirely when the business id
// env var is not provisioned.
const DODO_PORTAL_URL = buildDodoPortalUrl(
  import.meta.env.PROD,
  (import.meta.env.VITE_DODO_BUSINESS_ID as string | undefined) ?? ""
);

interface AccountPanelProps {
  open: boolean;
  onClose: () => void;
  /** Called after the account is deleted server-side so the app clears local auth state. */
  onLoggedOut: () => void;
}

function formatTimestamp(value: string | null) {
  if (!value) return "unknown";
  const time = new Date(value).getTime();
  if (Number.isNaN(time)) return "unknown";
  return new Date(time).toLocaleString();
}

/**
 * Account management surface (PRD 2.1A): active sessions, log-out-everywhere,
 * GDPR data export and account deletion. All adapter calls degrade silently
 * when the backend is unavailable — guest/offline play is never blocked.
 */
export function AccountPanel({ open, onClose, onLoggedOut }: AccountPanelProps) {
  // Billing is a real-account feature: guests have no backend subscription.
  const username = useAuthStore((state) => state.username);
  const showBilling = DODO_PORTAL_URL !== null && username !== "guest";

  const [sessions, setSessions] = useState<SessionInfo[]>([]);
  const [sessionsAvailable, setSessionsAvailable] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  const refreshSessions = useCallback(async () => {
    setIsLoading(true);
    const result = await getAuthAdapter().listSessions();
    setSessions(result.sessions);
    setSessionsAvailable(result.available);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    setStatusMessage("");
    setErrorMessage("");
    setDeleteConfirm("");
    void refreshSessions();
  }, [open, refreshSessions]);

  const handleRevokeAll = async () => {
    if (isBusy) return;
    setIsBusy(true);
    setErrorMessage("");
    try {
      const result = await getAuthAdapter().revokeAllSessions();
      if (!result.ok) {
        setErrorMessage(result.message ?? "Could not revoke sessions.");
        return;
      }
      setStatusMessage("Logged out everywhere else. This session stays active.");
      void refreshSessions();
    } catch {
      setErrorMessage("Something went wrong. Please try again.");
    } finally {
      setIsBusy(false);
    }
  };

  const handleExport = async () => {
    if (isBusy) return;
    setIsBusy(true);
    setErrorMessage("");
    try {
      const data = await getAuthAdapter().exportData();
      if (data === null) {
        setErrorMessage("Data export is unavailable right now.");
        return;
      }
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "wireops-data-export.json";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatusMessage("Your data export has been downloaded.");
    } catch {
      setErrorMessage("Something went wrong. Please try again.");
    } finally {
      setIsBusy(false);
    }
  };

  const handleDelete = async () => {
    if (isBusy || deleteConfirm !== "DELETE") return;
    setIsBusy(true);
    setErrorMessage("");
    try {
      const result = await getAuthAdapter().deleteAccount({ confirm: deleteConfirm });
      if (!result.ok) {
        setErrorMessage(result.message ?? "Could not delete the account.");
        return;
      }
      onClose();
      onLoggedOut();
    } catch {
      setErrorMessage("Something went wrong. Please try again.");
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-w-md">
        <DialogTitle>Account</DialogTitle>
        <DialogDescription>
          Manage your sessions and personal data. Progress stays on this device even without a backend.
        </DialogDescription>

        <section aria-label="Active sessions" className="mt-2 space-y-2">
          <h3 className="text-sm font-medium text-foreground">Active sessions</h3>
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading sessions…</p>
          ) : sessionsAvailable && sessions.length > 0 ? (
            <ul className="space-y-1.5">
              {sessions.map((session) => (
                <li
                  key={session.id}
                  className="flex items-center gap-2 rounded-md border border-border/60 bg-muted/30 px-3 py-2 text-xs text-muted-foreground"
                >
                  <Laptop className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate">
                    {session.userAgent ?? "Unknown device"} · last seen {formatTimestamp(session.lastSeenAt)}
                  </span>
                  {session.current && (
                    <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-medium text-primary">
                      This device
                    </span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              {sessionsAvailable ? "No other active sessions." : "Session management needs the backend — offline mode active."}
            </p>
          )}
          <button
            type="button"
            className="chip ghost"
            onClick={handleRevokeAll}
            disabled={isBusy || !sessionsAvailable}
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" /> Log out everywhere else
          </button>
        </section>

        {showBilling && DODO_PORTAL_URL && (
          <section aria-label="Billing" className="mt-4 space-y-2">
            <h3 className="text-sm font-medium text-foreground">Billing</h3>
            <a
              className="chip ghost"
              href={DODO_PORTAL_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <CreditCard className="h-3.5 w-3.5" aria-hidden="true" /> Manage billing
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </section>
        )}

        <section aria-label="Your data" className="mt-4 space-y-2">
          <h3 className="text-sm font-medium text-foreground">Your data</h3>
          <button type="button" className="chip ghost" onClick={handleExport} disabled={isBusy}>
            <Download className="h-3.5 w-3.5" aria-hidden="true" /> Export my data
          </button>
        </section>

        <section aria-label="Danger zone" className="mt-4 space-y-2 rounded-md border border-destructive/40 p-3">
          <h3 className="flex items-center gap-1.5 text-sm font-medium text-destructive">
            <ShieldAlert className="h-4 w-4" aria-hidden="true" /> Delete account
          </h3>
          <p className="text-xs text-muted-foreground">
            Permanently removes your account, XP and progress from the server. Type DELETE to confirm.
          </p>
          <label className="sr-only" htmlFor="account-delete-confirm">
            Type DELETE to confirm account deletion
          </label>
          <input
            id="account-delete-confirm"
            type="text"
            value={deleteConfirm}
            onChange={(event) => setDeleteConfirm(event.target.value)}
            placeholder="DELETE"
            autoComplete="off"
            className="w-full rounded-md border border-border bg-background px-3 py-1.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-destructive/50"
          />
          <button
            type="button"
            className="chip"
            style={{ color: "var(--destructive, #ef4444)" }}
            onClick={handleDelete}
            disabled={isBusy || deleteConfirm !== "DELETE"}
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete my account
          </button>
        </section>

        {statusMessage && (
          <p role="status" className="mt-3 text-xs text-primary">
            {statusMessage}
          </p>
        )}
        {errorMessage && (
          <p role="alert" className="mt-3 text-xs text-destructive">
            {errorMessage}
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}
