import { type ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuthStore } from "@wireops/core";

interface AdminGuardProps {
  children: ReactNode;
}

// NOTE: This guard relies on client-side Zustand state (UI gating only).
// It does NOT by itself provide security — server-side enforcement landed in
// Phase 2 via requireRole checks in the Pages Functions (D1-backed roles), so
// privileged API routes verify the admin role independently of this guard.
export function AdminGuard({ children }: AdminGuardProps) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const role = useAuthStore((state) => state.role);

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  if (role !== "Admin") {
    return <Navigate to="/scenarios" replace />;
  }
  return <>{children}</>;
}
