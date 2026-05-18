import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Mail, ShieldCheck } from "lucide-react";
import { useAuthStore, useAuditStore, type UserRole } from "@wireops/core";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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

  const canRequestCode = useMemo(() => email.trim().includes("@"), [email]);
  const canVerify = useMemo(() => isVerified || code.trim().length >= 4, [code, isVerified]);

  const handleRequestCode = async () => {
    if (!canRequestCode || isSendingCode) return;
    setIsSendingCode(true);

    const derivedRole: UserRole = "Developer";
    const result = await requestLoginCode({ email: email.trim().toLowerCase(), role: derivedRole });
    setIsSendingCode(false);

    if (!result.ok) {
      setError(result.message ?? "Could not send code.");
      setSuccessMessage("");
      setIsVerified(false);
      return;
    }

    setRole(derivedRole);
    setError("");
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
      <DialogContent className="glass-panel border-white/10 bg-background/90 backdrop-blur-xl sm:max-w-[520px]">
        <motion.div initial={{ opacity: 0, scale: 0.96, y: 4 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.22, ease: "easeOut" }} className="p-6">
          <DialogHeader className="mb-5">
            <DialogTitle className="text-xl font-semibold">Start your session</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Use email login codes for a shared Cloudflare session. No passwords stored in the browser.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="ac-email" className="text-sm">Email</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="ac-email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                    setSuccessMessage("");
                    setIsVerified(false);
                  }}
                  placeholder="name@example.com"
                  className="pl-9"
                  autoFocus
                  onKeyDown={(e) => e.key === "Enter" && void handleRequestCode()}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="ac-code" className="text-sm">Login code</Label>
              <div className="relative">
                <ShieldCheck className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="ac-code"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    setError("");
                    setSuccessMessage("");
                    setIsVerified(false);
                  }}
                  placeholder="6-digit code"
                  className="pl-9"
                  onKeyDown={(e) => e.key === "Enter" && void handleVerify()}
                />
              </div>
            </div>

            {error ? <p className="text-sm text-rose-300">{error}</p> : null}
            {successMessage ? <p className="text-sm text-emerald-300">{successMessage}</p> : null}
          </div>

          <div className="mt-6 flex gap-3">
            <motion.div className="flex-1" whileHover={{ scale: canRequestCode && !isSendingCode ? 1.01 : 1 }} whileTap={{ scale: canRequestCode && !isSendingCode ? 0.98 : 1 }}>
              <Button className="w-full" variant="secondary" disabled={!canRequestCode || isSendingCode || isVerifying} onClick={() => void handleRequestCode()}>
                {isSendingCode ? "Sending..." : "Send code"}
              </Button>
            </motion.div>

            <motion.div className="flex-1" whileHover={{ scale: canVerify && !isVerifying ? 1.01 : 1 }} whileTap={{ scale: canVerify && !isVerifying ? 0.98 : 1 }}>
              <Button className="w-full" disabled={!canVerify || isSendingCode || isVerifying} onClick={() => void handleVerify()}>
                {isVerifying ? "Verifying..." : "Verify"}
              </Button>
            </motion.div>
          </div>

          <div className="mt-3">
            <motion.div whileHover={{ scale: isVerified && !isContinuing ? 1.01 : 1 }} whileTap={{ scale: isVerified && !isContinuing ? 0.98 : 1 }}>
              <Button className="w-full" variant="outline" disabled={!isVerified || isSendingCode || isVerifying || isContinuing} onClick={() => void handleContinue()}>
                {isContinuing ? "Opening..." : "Continue →"}
              </Button>
            </motion.div>
          </div>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}
