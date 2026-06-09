import { memo } from "react";
import type { SavedCanvasRecord } from "@wireops/core";
import { Download, RotateCcw, Save, Trash2 } from "lucide-react";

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
    <div className="prob-block">
      <h4><Save className="h-3 w-3" /> Save canvas</h4>
      <input
        className="input idle"
        value={saveName}
        onChange={(event) => onSaveNameChange(event.target.value)}
        aria-label="Canvas name"
        style={{ marginBottom: 10 }}
      />
      <div style={{ display: "flex", gap: 8 }}>
        <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={onSave}>
          <Save className="h-3.5 w-3.5" /> Save
        </button>
        <button className="btn btn-sm" style={{ flex: 1 }} onClick={onReset}>
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      <div className="hub-list" style={{ maxHeight: 200, overflow: "auto", marginTop: 10 }}>
        {savedCanvases.map((entry) => (
          <div key={entry.id} className="hub-item">
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="hub-name">{entry.name}</div>
              <div style={{ fontSize: 10, color: "var(--ink-3)" }}>{new Date(entry.updatedAt).toLocaleString()}</div>
            </div>
            <button className="btn btn-sm" onClick={() => onLoad(entry.id)} aria-label="Load canvas" style={{ padding: 6 }}>
              <Download className="h-3.5 w-3.5" />
            </button>
            <button className="btn btn-sm" onClick={() => onDelete(entry.id)} aria-label="Delete canvas" style={{ padding: 6 }}>
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
        {!savedCanvases.length ? <p style={{ fontSize: 12, color: "var(--ink-3)" }}>No saved canvases yet.</p> : null}
      </div>
    </div>
  );
});
