import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import type { UserRole } from "../types/simulation";
import { loginPayloadSchema } from "../schemas/simulationSchemas";
import { getAuthAdapter } from "@wireops/auth";

interface AuthState {
  isAuthenticated: boolean;
  username: string;
  role: UserRole;
  isLoginModalOpen: boolean;
  openLoginModal: () => void;
  closeLoginModal: () => void;
  login: (input: { username: string; role: UserRole }) => Promise<{ ok: boolean; message?: string }>;
  setRole: (role: UserRole) => void;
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
        login: async (input) => {
          const parsed = loginPayloadSchema.safeParse(input);

          if (!parsed.success) {
            return {
              ok: false,
              message: "Please provide a valid username and role."
            };
          }

          const result = await getAuthAdapter().login(parsed.data);
          if (!result.ok) {
            return result;
          }

          set(
            {
              isAuthenticated: true,
              username: parsed.data.username,
              role: parsed.data.role,
              isLoginModalOpen: false
            },
            false,
            "auth/login"
          );

          return { ok: true };
        },
        setRole: (role) => set({ role }, false, "auth/setRole"),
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
