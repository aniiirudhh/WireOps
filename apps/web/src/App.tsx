import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  devSimDb,
  resolveLevelByXp,
  useAuthStore,
  useAuditStore,
  useProgressStore,
  useSessionStore
} from "@wireops/core";
import { THEME_STORAGE_KEY, getInitialTheme, type ThemeMode } from "@/lib/theme";
import { AppHeader } from "@/components/AppHeader";
import { MobileBanner } from "@/components/MobileBanner";
import { NoticeToast } from "@/components/NoticeToast";
import { AuthChoiceModal } from "@/components/AuthChoiceModal";
import { AppRouter } from "@/AppRouter";
import { useAppSetup } from "@/hooks/useAppSetup";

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

  const inCanvas = location.pathname.startsWith("/canvas") && isAuthenticated;

  return (
    <div className="min-h-screen">
      <AuthChoiceModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={() => {
          setAuthModalOpen(false);
          const { username: uname } = useAuthStore.getState();
          void devSimDb.sessions.where("username").equals(uname).first().then(async (existing) => {
            if (existing) {
              await loadSession(uname);
            } else {
              await createSession(uname);
            }
            void navigate("/scenarios");
          });
        }}
      />

      <AppHeader
        theme={theme}
        onToggleTheme={toggleTheme}
        isAuthenticated={isAuthenticated}
        role={role}
        badgeLevel={badgeLevel}
        onShare={() => void handleShare()}
        onLogout={handleLogout}
        onStartLearning={() => setAuthModalOpen(true)}
        {...(role === "Admin" && { onNavigateAdmin: handleNavigateAdmin })}
        {...(inCanvas && { xp, level, onBackToScenarios: () => void navigate("/scenarios") })}
      />

      <MobileBanner />
      <NoticeToast message={notice} />

      <AppRouter onGetStarted={() => setAuthModalOpen(true)} />
    </div>
  );
}
