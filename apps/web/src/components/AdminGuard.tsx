import { type ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuthStore } from "@wireops/core";

interface AdminGuardProps {
  children: ReactNode;
}

// NOTE: This guard relies on client-side Zustand state (UI gating only).
// It does NOT provide server-side security. Phase 2 will add Supabase RLS
// policies so that cross-user data queries require a verified admin role.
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
