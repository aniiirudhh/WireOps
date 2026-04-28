import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2 } from "lucide-react";
import type { DnDItem, DnDZone } from "@wireops/scenarios";
import type { ScenarioValidationResult } from "@wireops/core";

interface DnDChallengeProps {
  title: string;
  description: string;
  items: DnDItem[];
  zones: DnDZone[];
  onPlacementChange: (placements: Record<string, string[]>) => void;
  validationResult?: ScenarioValidationResult | null;
  disabled?: boolean;
}

export function DnDChallenge({
  title,
  description,
  items,
  zones,
  onPlacementChange,
  validationResult,
  disabled = false
}: DnDChallengeProps) {
  const [placements, setPlacements] = useState<Record<string, string[]>>(() => {
    return Object.fromEntries(zones.map((z) => [z.id, []]));
  });

  const draggingItemRef = useRef<{ id: string; source: string | null } | null>(null);
  const zoneRefs = useRef<Record<string, HTMLDivElement>>({});

  useEffect(() => {
    onPlacementChange(placements);
  }, [placements, onPlacementChange]);

  const unplacedItems = items.filter((item) => {
    const isPlaced = Object.values(placements).some((zone) => zone.includes(item.id));
    return !isPlaced;
  });

  const handleDragStart = (itemId: string, sourceZoneId: string | null) => {
    if (disabled) return;
    draggingItemRef.current = { id: itemId, source: sourceZoneId };
  };

  const handleDrop = (zoneId: string) => {
    const draggingItem = draggingItemRef.current;
    if (!draggingItem || disabled) return;

    const zone = zones.find((z) => z.id === zoneId);
    if (zone && zone.acceptedItemIds.includes(draggingItem.id)) {
      const maxItems = zone.maxItems ?? Infinity;
      if ((placements[zoneId]?.length ?? 0) < maxItems) {
        setPlacements((prev) => {
          const newPlacements = { ...prev };
          // Remove from source if moving between zones
          if (draggingItem.source && draggingItem.source !== zoneId) {
            newPlacements[draggingItem.source] = (
              newPlacements[draggingItem.source] ?? []
            ).filter((id) => id !== draggingItem.id);
          }
          // Add to target zone
          newPlacements[zoneId] = [...(newPlacements[zoneId] ?? []), draggingItem.id];
          return newPlacements;
        });
      }
    }

    draggingItemRef.current = null;
  };

  const handleDragEnd = () => {
    draggingItemRef.current = null;
  };

  const handleRemoveFromZone = (zoneId: string, itemId: string) => {
    setPlacements((prev) => ({
      ...prev,
      [zoneId]: (prev[zoneId] ?? []).filter((id) => id !== itemId)
    }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        {/* Unplaced Items Pool */}
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-slate-200">Available Items</h3>
          <div className="p-4 rounded-lg border border-sky-400/20 bg-sky-500/5 min-h-24 flex flex-wrap gap-2 items-start content-start">
            {unplacedItems.length === 0 ? (
              <p className="text-xs text-slate-400 w-full">All items placed</p>
            ) : (
              unplacedItems.map((item) => (
                <div
                  key={item.id}
                  draggable={!disabled}
                  onDragStart={() => handleDragStart(item.id, null)}
                  onDragEnd={handleDragEnd}
                  className="px-3 py-2 rounded-lg bg-sky-500/20 border border-sky-400/40 text-sky-200 text-xs font-medium cursor-move hover:bg-sky-500/30 transition-colors select-none"
                  title={item.description}
                >
                  {item.label}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Drop Zones */}
        <div className="grid grid-cols-2 gap-4">
          {zones.map((zone) => {
            const placedItemsInZone = placements[zone.id] ?? [];
            const isFull = (zone.maxItems ?? Infinity) <= placedItemsInZone.length;
            const allCorrect = placedItemsInZone.every((itemId) =>
              zone.acceptedItemIds.includes(itemId)
            );
            const borderColor =
              placedItemsInZone.length === 0
                ? "border-slate-600/50"
                : allCorrect
                  ? "border-emerald-400/50"
                  : "border-amber-400/50";

            return (
              <div
                key={zone.id}
                ref={(el) => {
                  if (el) zoneRefs.current[zone.id] = el;
                }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(zone.id)}
                className={`p-4 rounded-lg border-2 border-dashed ${borderColor} min-h-32 transition-colors`}
              >
                <div className="mb-3">
                  <h4 className="text-sm font-medium text-slate-200">{zone.label}</h4>
                  <p className="text-xs text-slate-400 mt-1">{zone.description}</p>
                  {zone.maxItems && (
                    <p className="text-xs text-slate-500 mt-1">
                      Capacity: {placedItemsInZone.length}/{zone.maxItems}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  {placedItemsInZone.map((itemId) => {
                    const item = items.find((i) => i.id === itemId);
                    const isCorrect = zone.acceptedItemIds.includes(itemId);
                    const itemBg = isCorrect
                      ? "bg-emerald-500/20 border-emerald-400/40 text-emerald-200"
                      : "bg-amber-500/20 border-amber-400/40 text-amber-200";

                    return (
                      <div
                        key={itemId}
                        draggable={!disabled}
                        onDragStart={() => handleDragStart(itemId, zone.id)}
                        onDragEnd={handleDragEnd}
                        className={`px-3 py-2 rounded-lg border ${itemBg} text-xs font-medium cursor-move hover:opacity-80 transition-opacity flex items-center justify-between group`}
                      >
                        <span>{item?.label}</span>
                        {isCorrect && <CheckCircle2 className="w-4 h-4" />}
                      </div>
                    );
                  })}
                  {placedItemsInZone.length === 0 && (
                    <p className="text-xs text-slate-500 italic">Drop items here</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {validationResult && (
          <div className="mt-6 p-4 rounded-lg border border-sky-400/20 bg-sky-500/10">
            <p className="text-sm text-sky-200 font-medium mb-2">Validation Feedback:</p>
            <ul className="space-y-1">
              {validationResult.feedback.map((msg, idx) => (
                <li key={idx} className="text-xs text-sky-300 flex items-start gap-2">
                  <span className="mt-1">•</span>
                  <span>{msg}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
