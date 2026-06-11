import { memo, useState } from "react";
import type { LevelLabel, UserRole } from "@wireops/core";
import { XP_LEVELS, useAuthStore, useProgressStore } from "@wireops/core";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, BarChart3, LogOut, Moon, Route, Share2, Sun, UserCog } from "lucide-react";
import type { ThemeMode } from "@/lib/theme";
import { AccountPanel } from "./AccountPanel";

interface AppHeaderProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  isAuthenticated: boolean;
  role: UserRole | null;
  badgeLevel: LevelLabel;
  onShare: () => void;
  onLogout: () => void;
  onStartLearning: () => void;
  // XP bar — only provided in canvas view when authenticated
  xp?: number;
  level?: string;
  // Back to scenario picker
  onBackToScenarios?: () => void;
  // Admin navigation
  onNavigateAdmin?: () => void;
}

function Logo({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="3" fill="#4FC3E0" />
      <circle cx="6" cy="6" r="2" fill="#4FC3E0" opacity="0.9" />
      <circle cx="26" cy="6" r="2" fill="#4FC3E0" opacity="0.6" />
      <circle cx="6" cy="26" r="2" fill="#4FC3E0" opacity="0.6" />
      <circle cx="26" cy="26" r="2" fill="#4FC3E0" opacity="0.9" />
      <path d="M8 8 14 14M24 8 18 14M8 24 14 18M24 24 18 18" stroke="#4FC3E0" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Real XP/level HUD — bound to the live progress + auth stores.
 * Progress is computed against XP_LEVELS thresholds (no fabricated "/500").
 * The design's streak chip is intentionally omitted: the app has no streak data.
 */
function PlayerHud() {
  const xp = useProgressStore((s) => s.xp);
  const levelLabel = useProgressStore((s) => s.level);
  const username = useAuthStore((s) => s.username);

  const idx = XP_LEVELS.reduce((acc, entry, i) => (xp >= entry.minXp ? i : acc), 0);
  const currentThreshold = XP_LEVELS[idx]?.minXp ?? 0;
  const nextThreshold = XP_LEVELS[idx + 1]?.minXp;
  const goal = nextThreshold !== undefined ? nextThreshold - currentThreshold : Math.max(xp - currentThreshold, 1);
  const current = Math.min(Math.max(0, xp - currentThreshold), goal);
  const pct = goal > 0 ? (current / goal) * 100 : 100;
  const avatar = username ? username.charAt(0).toUpperCase() : "◉";

  return (
    <div className="hud" role="status" aria-label="Player progress">
      <div className="hud-ava">{avatar}</div>
      <div className="hud-meta">
        <div className="hud-top">
          <b>{username || "guest"}</b>
          <span>{levelLabel} · {current}/{goal} XP</span>
        </div>
        <div className="hud-bar">
          <div className="hud-bar-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  );
}

export const AppHeader = memo(function AppHeader({
  theme,
  onToggleTheme,
  isAuthenticated,
  role,
  onShare,
  onLogout,
  onStartLearning,
  onBackToScenarios,
  onNavigateAdmin,
}: AppHeaderProps) {
  const [accountOpen, setAccountOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="nav">
      <div className="brand">
        {onBackToScenarios && (
          <button className="chip ghost" onClick={onBackToScenarios} aria-label="Back to scenario picker" style={{ marginRight: 4 }}>
            <ArrowLeft className="h-3.5 w-3.5" /> Scenarios
          </button>
        )}
        <div className="brand-mark"><Logo size={20} /></div>
        <div>
          <div className="brand-name">WireOps</div>
          <div className="brand-tag">Gamified Cloud · AI/ML simulations</div>
        </div>
      </div>

      <div className="nav-right">
        <button className="chip ghost" onClick={onToggleTheme} aria-label="Toggle dark mode">
          {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          {theme === "dark" ? "Light" : "Dark"}
        </button>

        {isAuthenticated ? (
          <>
            {role === "Admin" && (
              <button className="chip active" onClick={() => onNavigateAdmin?.()} aria-label="Admin analytics">
                <BarChart3 className="h-3.5 w-3.5" /> Analytics
              </button>
            )}
            <button className="chip ghost" onClick={() => navigate("/journey")} aria-label="Journey">
              <Route className="h-3.5 w-3.5" /> Journey
            </button>
            <PlayerHud />
            <button className="chip ghost" onClick={onShare} aria-label="Share URL">
              <Share2 className="h-3.5 w-3.5" /> Share
            </button>
            <button className="chip ghost" onClick={() => setAccountOpen(true)} aria-label="Account settings">
              <UserCog className="h-3.5 w-3.5" /> Account
            </button>
            <button className="chip ghost" onClick={onLogout} aria-label="Log out">
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
            <AccountPanel open={accountOpen} onClose={() => setAccountOpen(false)} onLoggedOut={onLogout} />
          </>
        ) : (
          <button className="btn btn-primary btn-sm" onClick={onStartLearning}>
            Get Started <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </header>
  );
});
