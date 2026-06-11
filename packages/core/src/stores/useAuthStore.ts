import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import type { UserRole } from "../types/simulation";
import { getAuthAdapter } from "@wireops/auth";

interface AuthState {
  isAuthenticated: boolean;
  username: string;
  role: UserRole;
  isLoginModalOpen: boolean;
  openLoginModal: () => void;
  closeLoginModal: () => void;
  requestLoginCode: (
    input: { email: string; role: UserRole }
  ) => Promise<{ ok: boolean; message?: string; data?: { code?: string; retryAfterSeconds?: number } }>;
  verifyLoginCode: (input: { email: string; code: string }) => Promise<{ ok: boolean; message?: string; data?: { email?: string; role?: UserRole } }>;
  setRole: (role: UserRole) => void;
  startGuestSession: () => void;
  logout: () => Promise<void>;
  initializeSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set) => ({
        isAuthenticated: false,
        username: "",
        role: "Developer",
        isLoginModalOpen: false,
        openLoginModal: () => set({ isLoginModalOpen: true }, false, "auth/openLoginModal"),
        closeLoginModal: () => set({ isLoginModalOpen: false }, false, "auth/closeLoginModal"),
        requestLoginCode: async ({ email, role }) => {
          const result = await getAuthAdapter().requestLoginCode({ email, role });
          if (result.ok) {
            set({ username: email, role }, false, "auth/requestLoginCode");
            if (result.data?.code) {
              console.log(`[DEV] Login code for ${email}: ${result.data.code}`);
            }
          }
          return result;
        },
        verifyLoginCode: async ({ email, code }) => {
          const result = await getAuthAdapter().verifyLoginCode({ email, code });
          if (!result.ok) return result;

          set(
            {
              isAuthenticated: true,
              username: email,
              role: result.data?.role ?? useAuthStore.getState().role,
              isLoginModalOpen: false
            },
            false,
            "auth/verifyLoginCode"
          );

          return result;
        },
        setRole: (role) => set({ role }, false, "auth/setRole"),
        // Local guest session for the "try the demo" path — no backend involved,
        // progress lives entirely in local storage/Dexie (free-tier guarantee).
        startGuestSession: () =>
          set(
            {
              isAuthenticated: true,
              username: "guest",
              role: "Developer",
              isLoginModalOpen: false
            },
            false,
            "auth/startGuestSession"
          ),
        logout: async () => {
          await getAuthAdapter().logout();
          set(
            {
              isAuthenticated: false,
              username: "",
              role: "Developer",
              isLoginModalOpen: true
            },
            false,
            "auth/logout"
          );
        },
        initializeSession: async () => {
          // Guest sessions are purely local — don't let a null backend session
          // log the guest out on reload.
          const current = useAuthStore.getState();
          if (current.isAuthenticated && current.username === "guest") return;

          const session = await getAuthAdapter().getSession();
          set(
            {
              isAuthenticated: Boolean(session),
              username: session?.username ?? "",
              role: session?.role ?? "Developer",
              isLoginModalOpen: !session
            },
            false,
            "auth/sessionInit"
          );
        }
      }),
      {
        name: "wireops-auth",
        partialize: (state) => ({
          isAuthenticated: state.isAuthenticated,
          username: state.username,
          role: state.role
        })
      }
    ),
    {
      name: "wireops-auth-store"
    }
  )
);
