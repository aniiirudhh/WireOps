import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  configureSyncAdapter,
  createSupabaseSyncAdapter,
  devSimDb,
  getSupabaseClient,
  resolveLevelByXp,
  useAuthStore,
  useAuditStore,
  useProgressStore,
  useSessionStore
} from "@wireops/core";
import { THEME_STORAGE_KEY, getInitialTheme, type ThemeMode } from "@/lib/theme";
import { trackEvent } from "@/lib/telemetry";
import { AppHeader } from "@/components/AppHeader";
import { MobileBanner } from "@/components/MobileBanner";
import { NoticeToast } from "@/components/NoticeToast";
import { AuthChoiceModal } from "@/components/AuthChoiceModal";
import { AppRouter } from "@/AppRouter";
import { useAppSetup } from "@/hooks/useAppSetup";

type AuthFlowStage = "idle" | "editing" | "completed";

export default function App() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const role = useAuthStore((state) => state.role);
  const logout = useAuthStore((state) => state.logout);

  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());

  const xp = useProgressStore((state) => state.xp);
  const level = useProgressStore((state) => state.level);

  const auditRecord = useAuditStore((state) => state.record);

  const clearSession = useSessionStore((state) => state.clearSession);
  const createSession = useSessionStore((state) => state.createSession);
  const loadSession = useSessionStore((state) => state.loadSession);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authFlowStage, setAuthFlowStage] = useState<AuthFlowStage>("idle");
  const [notice, setNotice] = useState("");

  const navigate = useNavigate();
  const location = useLocation();

  useAppSetup();

  const showNotice = useCallback((message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2600);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.style.colorScheme = theme;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {}
  }, [theme]);

  const handleLogout = useCallback(() => {
    const { username: currentUser } = useAuthStore.getState();
    auditRecord({ username: currentUser, action: "logout", details: "" });
    logout();
    clearSession();
    setAuthFlowStage("idle");
    setAuthModalOpen(false);
    void navigate("/");
    showNotice("Logged out");
  }, [auditRecord, clearSession, logout, navigate, showNotice]);

  const handleShare = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showNotice("Page URL copied to clipboard");
    } catch {
      showNotice("Failed to access clipboard");
    }
  }, [showNotice]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const badgeLevel = useMemo(() => resolveLevelByXp(xp), [xp]);

  const handleNavigateAdmin = useCallback(() => {
    void navigate("/admin/analytics");
  }, [navigate]);

  const initializeUserSession = useCallback(async (username: string) => {
    const existing = await devSimDb.sessions.where("username").equals(username).first();
    if (existing) {
      await loadSession(username);
    } else {
      await createSession(username);
    }

    const client = getSupabaseClient();
    if (client) {
      configureSyncAdapter(createSupabaseSyncAdapter(client), username);
    }
  }, [createSession, loadSession]);

  const handleAuthSaveSuccess = useCallback(async ({ username }: { username: string; role: string }) => {
    await initializeUserSession(username);
    setAuthFlowStage("editing");
    showNotice("Settings saved");
  }, [initializeUserSession, showNotice]);

  const handleAuthContinue = useCallback(async () => {
    const { username: currentUsername } = useAuthStore.getState();
    if (!currentUsername) return;
    await initializeUserSession(currentUsername);
    setAuthFlowStage("completed");
    setAuthModalOpen(false);
    void navigate("/scenarios");
  }, [initializeUserSession, navigate]);

  const handleOpenAuthFlow = useCallback(() => {
    setAuthFlowStage("editing");
    setAuthModalOpen(true);
  }, []);

  const handleTryDemo = useCallback(async () => {
    if (!useAuthStore.getState().isAuthenticated) {
      useAuthStore.getState().startGuestSession();
      await initializeUserSession("guest");
    }
    trackEvent("demo_start");
    void navigate("/canvas/canvas-demo");
  }, [initializeUserSession, navigate]);

  const handleCloseAuthFlow = useCallback(() => {
    setAuthModalOpen(false);
    setAuthFlowStage((prev) => (prev === "completed" ? prev : "idle"));
  }, []);

  const inCanvas = location.pathname.startsWith("/canvas") && isAuthenticated;

  return (
    <div className="min-h-screen">
      <AuthChoiceModal
        open={authModalOpen}
        onClose={handleCloseAuthFlow}
        onSaveSuccess={handleAuthSaveSuccess}
        onContinue={handleAuthContinue}
      />

      <AppHeader
        theme={theme}
        onToggleTheme={toggleTheme}
        isAuthenticated={isAuthenticated}
        role={role}
        badgeLevel={badgeLevel}
        onShare={() => void handleShare()}
        onLogout={handleLogout}
        onStartLearning={handleOpenAuthFlow}
        {...(role === "Admin" && { onNavigateAdmin: handleNavigateAdmin })}
        {...(inCanvas && { xp, level, onBackToScenarios: () => void navigate("/scenarios") })}
      />

      <MobileBanner />
      <NoticeToast message={notice} />

      <AppRouter
        onGetStarted={handleOpenAuthFlow}
        onTryDemo={() => void handleTryDemo()}
        canRedirectAuthenticated={authFlowStage === "completed" && !authModalOpen}
      />
    </div>
  );
}
