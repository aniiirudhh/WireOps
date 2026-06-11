import { useMemo, useState } from "react";
import { ArrowRight, Lock, Mail, ShieldCheck } from "lucide-react";
import { useAuthStore, useAuditStore, type UserRole } from "@wireops/core";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  formatRateLimitMessage,
  resolveCooldownSeconds,
  useResendCooldown
} from "@/hooks/useResendCooldown";

interface AuthChoiceModalProps {
  open: boolean;
  onClose: () => void;
  onSaveSuccess: (input: { username: string; role: UserRole }) => Promise<void> | void;
  onContinue: () => Promise<void> | void;
}

export function AuthChoiceModal({ open, onClose, onSaveSuccess, onContinue }: AuthChoiceModalProps) {
  const requestLoginCode = useAuthStore((state) => state.requestLoginCode);
  const verifyLoginCode = useAuthStore((state) => state.verifyLoginCode);
  const setRole = useAuthStore((state) => state.setRole);
  const auditRecord = useAuditStore((state) => state.record);

  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isContinuing, setIsContinuing] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  // Track whether a code was already requested so the button reads "Resend code".
  const [codeRequested, setCodeRequested] = useState(false);
  // Client-side throttle: block code re-requests for 30s to curb spam/abuse.
  const { remaining: cooldown, isCoolingDown, start: startCooldown } = useResendCooldown();

  const canRequestCode = useMemo(
    () => email.trim().includes("@") && !isCoolingDown,
    [email, isCoolingDown]
  );
  const canVerify = useMemo(() => isVerified || code.trim().length >= 4, [code, isVerified]);

  const resetFeedback = () => {
    setError("");
    setSuccessMessage("");
    setIsVerified(false);
  };

  const handleRequestCode = async () => {
    if (!canRequestCode || isSendingCode) return;
    setIsSendingCode(true);

    const derivedRole: UserRole = "Developer";
    const result = await requestLoginCode({ email: email.trim().toLowerCase(), role: derivedRole });
    setIsSendingCode(false);

    if (!result.ok) {
      const retryAfterSeconds = result.data?.retryAfterSeconds;
      if (typeof retryAfterSeconds === "number") {
        // Rate-limited: show a friendly wait message and hold the cooldown
        // until the server window reopens.
        setError(formatRateLimitMessage(retryAfterSeconds));
        startCooldown(resolveCooldownSeconds(retryAfterSeconds));
      } else {
        setError(result.message ?? "Could not send code.");
      }
      setSuccessMessage("");
      setIsVerified(false);
      return;
    }

    setRole(derivedRole);
    setError("");
    setCodeRequested(true);
    startCooldown();
    setSuccessMessage("Code sent. Check your inbox, then verify to continue.");
  };

  const handleVerify = async () => {
    if (!canVerify || isVerifying) return;
    setIsVerifying(true);

    const result = await verifyLoginCode({ email: email.trim().toLowerCase(), code: code.trim() });
    setIsVerifying(false);

    if (!result.ok) {
      setError(result.message ?? "Code did not match.");
      setSuccessMessage("");
      setIsVerified(false);
      return;
    }

    auditRecord({ username: email.trim().toLowerCase(), action: "login", details: "Developer" });
    setError("");
    setSuccessMessage("Session ready. Continue when you're ready.");
    setIsVerified(true);
    await onSaveSuccess({ username: email.trim().toLowerCase(), role: "Developer" });
  };

  const handleContinue = async () => {
    if (!isVerified || isContinuing) return;
    setIsContinuing(true);
    await onContinue();
    setIsContinuing(false);
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="border-0 bg-transparent p-0 shadow-none sm:max-w-[460px]">
        <div className="modal">
          <DialogTitle asChild>
            <h2>Start your session</h2>
          </DialogTitle>
          <DialogDescription asChild>
            <p className="lead">
              Sign in with an email login code for a shared Cloudflare session. No passwords stored in the browser.
            </p>
          </DialogDescription>

          <div className="field">
            <label htmlFor="ac-email">Email</label>
            <div className="input-wrap">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: "var(--ink-3)" }} />
              <input
                id="ac-email"
                className={`input ${email ? "" : "idle"}`}
                style={{ paddingLeft: 38 }}
                value={email}
                onChange={(e) => { setEmail(e.target.value); resetFeedback(); }}
                placeholder="name@example.com"
                autoFocus
                onKeyDown={(e) => e.key === "Enter" && void handleRequestCode()}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="ac-code">Login code</label>
            <div className="input-wrap">
              <ShieldCheck className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: "var(--ink-3)" }} />
              <input
                id="ac-code"
                className="input idle"
                style={{ paddingLeft: 38 }}
                value={code}
                onChange={(e) => { setCode(e.target.value); resetFeedback(); }}
                placeholder="6-digit code"
                onKeyDown={(e) => e.key === "Enter" && void handleVerify()}
              />
            </div>
          </div>

          {error ? <p style={{ fontSize: 13, color: "var(--red)", margin: "0 0 8px" }}>{error}</p> : null}
          {successMessage ? <p style={{ fontSize: 13, color: "var(--green)", margin: "0 0 8px" }}>{successMessage}</p> : null}

          <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
            <button
              className="btn"
              style={{ flex: 1, opacity: !canRequestCode || isSendingCode ? 0.55 : 1 }}
              disabled={!canRequestCode || isSendingCode || isVerifying}
              onClick={() => void handleRequestCode()}
            >
              {isSendingCode
                ? "Sending..."
                : isCoolingDown
                  ? `Resend in ${cooldown}s`
                  : codeRequested
                    ? "Resend code"
                    : "Send code"}
            </button>
            <button
              className={`btn ${canVerify ? "btn-primary" : ""}`}
              style={{ flex: 1, opacity: !canVerify || isVerifying ? 0.55 : 1 }}
              disabled={!canVerify || isSendingCode || isVerifying}
              onClick={() => void handleVerify()}
            >
              {isVerifying ? "Verifying..." : "Verify"}
            </button>
          </div>

          <button
            className={`btn ${isVerified ? "btn-primary" : ""} btn-lg`}
            style={{ width: "100%", marginTop: 12, opacity: isVerified && !isContinuing ? 1 : 0.55, cursor: isVerified ? "pointer" : "not-allowed" }}
            disabled={!isVerified || isSendingCode || isVerifying || isContinuing}
            onClick={() => void handleContinue()}
          >
            {isContinuing ? "Opening..." : "Enter Simulation"} <ArrowRight className="h-3.5 w-3.5" />
          </button>

          <div style={{ fontSize: 11, color: "var(--ink-3)", marginTop: 14, textAlign: "center", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
            <Lock className="h-3 w-3" /> Email codes only — no passwords stored in your browser.
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
