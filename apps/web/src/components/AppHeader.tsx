import { memo } from "react";
import type { LevelLabel, UserRole } from "@wireops/core";
import { ArrowLeft, BadgeCheck, BarChart3, LogOut, Moon, Share2, Sparkles, Sun } from "lucide-react";
import type { ThemeMode } from "@/lib/theme";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HeaderXPBar } from "@/components/HeaderXPBar";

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

export const AppHeader = memo(function AppHeader({
  theme,
  onToggleTheme,
  isAuthenticated,
  role,
  badgeLevel,
  onShare,
  onLogout,
  onStartLearning,
  xp,
  level,
  onBackToScenarios,
  onNavigateAdmin
}: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/70 backdrop-blur-md">
      {/* Row 1: logo + nav + auth actions */}
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-6">
        <div className="flex items-center gap-2">
          {/* Back to scenarios button */}
          {onBackToScenarios && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onBackToScenarios}
              className="mr-1 gap-1.5 text-muted-foreground hover:text-foreground"
              aria-label="Back to scenario picker"
            >
              <ArrowLeft className="h-4 w-4" />
              Scenarios
            </Button>
          )}

          <div className="grid h-9 w-9 place-items-center rounded-xl border border-border bg-card/60">
            <Sparkles className="h-4 w-4 text-sky-300" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-tight md:text-base">WireOps</h1>
            <p className="text-[11px] text-muted-foreground md:text-xs">Gamified Cloud + AI/ML simulations</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={onToggleTheme} aria-label="Toggle dark mode">
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            {theme === "dark" ? "Light" : "Dark"}
          </Button>

          {isAuthenticated ? (
            <>
              {role === "Admin" && (
                <>
                  <Badge className="border-amber-500/40 bg-amber-500/10 text-amber-300" aria-label="Admin role">
                    Admin
                  </Badge>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onNavigateAdmin?.()}
                    className="gap-1.5 border-amber-500/30 text-amber-300 hover:bg-amber-500/10"
                  >
                    <BarChart3 className="h-4 w-4" />
                    Analytics
                  </Button>
                </>
              )}
              {role !== "Admin" && (
                <Badge variant="secondary" aria-label="Current role">
                  {role}
                </Badge>
              )}
              <Badge aria-label="Current level">{badgeLevel}</Badge>
              <Button variant="outline" size="sm" onClick={onShare}>
                <Share2 className="h-4 w-4" />
                Share URL
              </Button>
              <Button variant="ghost" size="sm" onClick={onLogout}>
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </>
          ) : (
            <Button size="sm" onClick={onStartLearning}>
              <BadgeCheck className="h-4 w-4" />
              Start Learning
            </Button>
          )}
        </div>
      </div>

      {/* Row 2: XP bar — only when in canvas view (xp prop provided) */}
      {xp !== undefined && level !== undefined && (
        <HeaderXPBar xp={xp} level={level} />
      )}
    </header>
  );
});
