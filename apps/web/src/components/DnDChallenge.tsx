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
  // Keyboard path: select an item, then activate a zone to place it.
  const [selectedItem, setSelectedItem] = useState<{ id: string; source: string | null } | null>(null);
  const [liveStatus, setLiveStatus] = useState("");

  useEffect(() => {
    onPlacementChange(placements);
  }, [placements, onPlacementChange]);

  const unplacedItems = items.filter((item) => {
    const isPlaced = Object.values(placements).some((zone) => zone.includes(item.id));
    return !isPlaced;
  });

  const placeItem = (moving: { id: string; source: string | null }, zoneId: string) => {
    const zone = zones.find((z) => z.id === zoneId);
    if (!zone || !zone.acceptedItemIds.includes(moving.id)) return false;
    const maxItems = zone.maxItems ?? Infinity;
    if ((placements[zoneId]?.length ?? 0) >= maxItems) return false;

    setPlacements((prev) => {
      const newPlacements = { ...prev };
      // Remove from source if moving between zones
      if (moving.source && moving.source !== zoneId) {
        newPlacements[moving.source] = (newPlacements[moving.source] ?? []).filter(
          (id) => id !== moving.id
        );
      }
      // Add to target zone
      newPlacements[zoneId] = [...(newPlacements[zoneId] ?? []), moving.id];
      return newPlacements;
    });
    return true;
  };

  const handleDragStart = (itemId: string, sourceZoneId: string | null) => {
    if (disabled) return;
    draggingItemRef.current = { id: itemId, source: sourceZoneId };
  };

  const handleDrop = (zoneId: string) => {
    const draggingItem = draggingItemRef.current;
    if (!draggingItem || disabled) return;
    placeItem(draggingItem, zoneId);
    draggingItemRef.current = null;
  };

  const handleDragEnd = () => {
    draggingItemRef.current = null;
  };

  const handleItemSelect = (itemId: string, sourceZoneId: string | null, label: string) => {
    if (disabled) return;
    if (selectedItem?.id === itemId) {
      setSelectedItem(null);
      setLiveStatus("Selection cleared.");
      return;
    }
    setSelectedItem({ id: itemId, source: sourceZoneId });
    setLiveStatus(`${label} selected. Choose a zone to place it.`);
  };

  const handleZoneActivate = (zoneId: string, zoneLabel: string) => {
    if (disabled || !selectedItem) return;
    const item = items.find((i) => i.id === selectedItem.id);
    const placed = placeItem(selectedItem, zoneId);
    setLiveStatus(
      placed
        ? `${item?.label ?? "Item"} placed in ${zoneLabel}.`
        : `${item?.label ?? "Item"} does not fit in ${zoneLabel}.`
    );
    if (placed) setSelectedItem(null);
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
        <p aria-live="polite" className="sr-only">
          {liveStatus}
        </p>
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-slate-200">Available Items</h3>
          <p className="text-xs text-slate-400">
            Drag items into zones, or click an item to select it and then click a zone to place it.
            Click a placed item to return it to the pool.
          </p>
          <div className="p-4 rounded-lg border border-sky-400/20 bg-sky-500/5 min-h-24 flex flex-wrap gap-2 items-start content-start">
            {unplacedItems.length === 0 ? (
              <p className="text-xs text-slate-400 w-full">All items placed</p>
            ) : (
              unplacedItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  draggable={!disabled}
                  disabled={disabled}
                  onDragStart={() => handleDragStart(item.id, null)}
                  onDragEnd={handleDragEnd}
                  onClick={() => handleItemSelect(item.id, null, item.label)}
                  aria-pressed={selectedItem?.id === item.id}
                  className={`px-3 py-2 rounded-lg border text-xs font-medium cursor-move transition-colors select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                    selectedItem?.id === item.id
                      ? "bg-sky-500/40 border-sky-300 text-sky-100 ring-2 ring-sky-400"
                      : "bg-sky-500/20 border-sky-400/40 text-sky-200 hover:bg-sky-500/30"
                  }`}
                  title={item.description}
                >
                  {item.label}
                </button>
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
                onClick={() => handleZoneActivate(zone.id, zone.label)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleZoneActivate(zone.id, zone.label);
                  }
                }}
                role="button"
                tabIndex={disabled ? -1 : 0}
                aria-label={`${zone.label} zone${selectedItem ? ", press Enter to place the selected item" : ""}`}
                className={`p-4 rounded-lg border-2 border-dashed ${borderColor} min-h-32 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  selectedItem ? "cursor-pointer" : ""
                }`}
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
                      <button
                        key={itemId}
                        type="button"
                        draggable={!disabled}
                        disabled={disabled}
                        onDragStart={() => handleDragStart(itemId, zone.id)}
                        onDragEnd={handleDragEnd}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveFromZone(zone.id, itemId);
                          setLiveStatus(`${item?.label ?? "Item"} returned to the pool.`);
                        }}
                        aria-label={`Remove ${item?.label ?? "item"} from ${zone.label}`}
                        className={`w-full px-3 py-2 rounded-lg border ${itemBg} text-xs font-medium cursor-move hover:opacity-80 transition-opacity flex items-center justify-between group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400`}
                      >
                        <span>{item?.label}</span>
                        {isCorrect && <CheckCircle2 className="w-4 h-4" aria-hidden="true" />}
                      </button>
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
