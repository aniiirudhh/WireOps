import { memo } from "react";
import type { SavedCanvasRecord } from "@wireops/core";
import { Download, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface SaveCanvasPanelProps {
  saveName: string;
  onSaveNameChange: (name: string) => void;
  savedCanvases: SavedCanvasRecord[];
  onSave: () => void;
  onReset: () => void;
  onLoad: (id: string) => void;
  onDelete: (id: string) => void;
}

export const SaveCanvasPanel = memo(function SaveCanvasPanel({
  saveName,
  onSaveNameChange,
  savedCanvases,
  onSave,
  onReset,
  onLoad,
  onDelete
}: SaveCanvasPanelProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Save Canvas</CardTitle>
        <CardDescription>Persist local simulation snapshots in IndexedDB (Dexie).</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Input value={saveName} onChange={(event) => onSaveNameChange(event.target.value)} aria-label="Canvas name" />

        <div className="flex items-center gap-2">
          <Button size="sm" onClick={onSave}>
            <Save className="h-4 w-4" />
            Save
          </Button>
          <Button size="sm" variant="secondary" onClick={onReset}>
            <Trash2 className="h-4 w-4" />
            Reset
          </Button>
        </div>

        <div className="max-h-52 space-y-2 overflow-auto pr-1">
          {savedCanvases.map((entry) => (
            <div key={entry.id} className="rounded-md border border-border bg-card/60 p-2">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-medium">{entry.name}</p>
                  <p className="text-xs text-muted-foreground">{new Date(entry.updatedAt).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-1">
                  <Button size="sm" variant="ghost" onClick={() => onLoad(entry.id)}>
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => onDelete(entry.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}

          {!savedCanvases.length ? <p className="text-sm text-muted-foreground">No saved canvases yet.</p> : null}
        </div>
      </CardContent>
    </Card>
  );
});
