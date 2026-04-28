import { memo } from "react";
import { Badge } from "@/components/ui/badge";

interface ChallengePageHeaderProps {
  title: string;
  xpReward: number;
  difficulty: string;
  difficultyClass: string;
  modality: string;
}

export const ChallengePageHeader = memo(function ChallengePageHeader({
  title,
  xpReward,
  difficulty,
  difficultyClass,
  modality
}: ChallengePageHeaderProps) {
  const modalityLabel =
    modality === "quiz" ? "Quiz"
    : modality === "dnd" ? "Drag & Drop"
    : modality === "slider" ? "Sliders"
    : "Canvas";

  return (
    <div className="mb-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-sm">+{xpReward} XP</Badge>
          <Badge className={`text-sm ${difficultyClass}`}>{difficulty}</Badge>
          <Badge className="text-sm bg-sky-500/10 text-sky-200 border border-sky-400/40">
            {modalityLabel}
          </Badge>
        </div>
      </div>
    </div>
  );
});
