import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useAuthStore, useAuditStore, type UserRole } from "@wireops/core";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AuthChoiceModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AuthChoiceModal({ open, onClose, onSuccess }: AuthChoiceModalProps) {
  const login = useAuthStore((state) => state.login);
  const auditRecord = useAuditStore((state) => state.record);

  const [username, setUsername] = useState("");
  const [adminCode, setAdminCode] = useState("");
  const [showAdminCode, setShowAdminCode] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const canSubmit = useMemo(() => username.trim().length >= 2, [username]);

  const handleSubmit = async () => {
    if (!canSubmit || isLoading) return;
    setIsLoading(true);

    const trimmedCode = adminCode.trim();
    // NOTE: VITE_ADMIN_CODE is embedded in the JS bundle at build time.
    // This is UI-level gating only, NOT production security.
    // Phase 2 will add Supabase RLS-based role verification.
    const expectedCode = import.meta.env.VITE_ADMIN_CODE as string | undefined;

    if (trimmedCode && trimmedCode !== expectedCode) {
      setError("Invalid admin code");
      setIsLoading(false);
      return;
    }

    const derivedRole: UserRole = trimmedCode && trimmedCode === expectedCode
      ? "Admin"
      : "Developer";

    const result = await login({ username: username.trim(), role: derivedRole });
    setIsLoading(false);

    if (!result.ok) {
      setError(result.message ?? "Login failed. Try a different username.");
      return;
    }

    auditRecord({ username: username.trim(), action: "login", details: derivedRole });

    setError("");
    setUsername("");
    setAdminCode("");
    setShowAdminCode(false);
    onSuccess();
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-sm overflow-hidden border-border bg-card/95 p-0 backdrop-blur-xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="p-6"
        >
          <DialogHeader className="mb-5">
            <DialogTitle className="text-xl font-semibold">Start your session</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Pick a username to unlock scenario guidance and XP tracking.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="ac-username" className="text-sm">Username</Label>
              <Input
                id="ac-username"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setError("");
                }}
                placeholder="e.g. dev-player"
                autoFocus
                onKeyDown={(e) => e.key === "Enter" && void handleSubmit()}
              />
            </div>

            <div>
              <button
                type="button"
                onClick={() => setShowAdminCode((prev) => !prev)}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                <ChevronDown
                  className={`h-3 w-3 transition-transform ${showAdminCode ? "rotate-180" : ""}`}
                />
                Admin code (optional)
              </button>
              {showAdminCode && (
                <div className="mt-2 space-y-1">
                  <Input
                    id="ac-admin-code"
                    type="password"
                    value={adminCode}
                    onChange={(e) => {
                      setAdminCode(e.target.value);
                      setError("");
                    }}
                    placeholder="Enter admin code"
                    onKeyDown={(e) => e.key === "Enter" && void handleSubmit()}
                  />
                </div>
              )}
            </div>

            {error ? <p className="text-sm text-rose-300">{error}</p> : null}
          </div>

          <motion.div
            className="mt-6"
            whileHover={{ scale: canSubmit && !isLoading ? 1.01 : 1 }}
            whileTap={{ scale: canSubmit && !isLoading ? 0.98 : 1 }}
          >
            <Button
              className="w-full"
              disabled={!canSubmit || isLoading}
              onClick={() => void handleSubmit()}
            >
              {isLoading ? "Loading..." : "Enter Simulation →"}
            </Button>
          </motion.div>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}
