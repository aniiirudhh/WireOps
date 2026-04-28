import { memo } from "react";
import { XP_LEVELS } from "@wireops/core";
import { CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface XPBadgePanelProps {
  username: string;
  role: string;
  xp: number;
  level: string;
  sessionId?: string | null;
  activeScenarioId: string | null;
  loadedScenarios: Array<{ id: string; title: string }>;
  onSwitchScenario: (scenarioId: string) => void;
}

export const XPBadgePanel = memo(function XPBadgePanel({
  username,
  role,
  xp,
  level,
  sessionId,
  activeScenarioId,
  loadedScenarios,
  onSwitchScenario
}: XPBadgePanelProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base">{username || "Guest"}</CardTitle>
            <CardDescription>{role}</CardDescription>
            {sessionId ? (
              <p className="mt-0.5 font-mono text-[10px] tracking-wide text-slate-500">
                Session #{sessionId.slice(0, 8)}
              </p>
            ) : null}
          </div>
          <Badge>{level}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {XP_LEVELS.map((badgeLevel) => (
            <Badge
              key={badgeLevel.label}
              variant={xp >= badgeLevel.minXp ? "default" : "secondary"}
              className={xp >= badgeLevel.minXp ? "border border-sky-300/40" : "opacity-70"}
            >
              {badgeLevel.label}
            </Badge>
          ))}
        </div>

        <div className="space-y-2" aria-label="Loaded scenarios">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Loaded Scenarios</p>
          <div className="max-h-36 space-y-1 overflow-auto pr-1">
            {loadedScenarios.length ? (
              loadedScenarios.map((scenario) => {
                const isActive = scenario.id === activeScenarioId;
                return (
                  <button
                    key={scenario.id}
                    type="button"
                    onClick={() => onSwitchScenario(scenario.id)}
                    className={`flex w-full items-center justify-between rounded-md border px-2.5 py-2 text-left text-sm transition ${
                      isActive
                        ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-200"
                        : "border-slate-700/70 bg-slate-900/50 text-slate-200 hover:border-slate-500/70"
                    }`}
                    aria-label={`Switch to ${scenario.title}`}
                  >
                    <span className="line-clamp-1">{scenario.title}</span>
                    {isActive ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" /> : null}
                  </button>
                );
              })
            ) : (
              <p className="rounded-md border border-slate-700/70 bg-slate-900/50 px-2.5 py-2 text-xs text-slate-400">
                No scenarios loaded yet.
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
});
