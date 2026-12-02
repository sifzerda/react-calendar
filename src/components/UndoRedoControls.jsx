// src/components/UndoRedoControls.jsx
import { Undo2, Redo2 } from "lucide-react";
import useAvailabilityStore from "../store/useAvailabilityStore";
import useSelectionStore from "../store/useSelectionStore";

const buttonClass = "flex items-center gap-1.5 rounded-lg border border-app-border-strong bg-app-surface px-3 py-2 text-sm hover:bg-app-hover disabled:cursor-not-allowed disabled:opacity-40";

export default function UndoRedoControls() {
  const canUndo = useAvailabilityStore((s) => s.undoStack.length > 0);
  const canRedo = useAvailabilityStore((s) => s.redoStack.length > 0);
  const saving = useAvailabilityStore((s) => s.saving);

  const undo = useAvailabilityStore((s) => s.undo);
  const redo = useAvailabilityStore((s) => s.redo);

  const previewLoading = useSelectionStore((s) => s.previewLoading);
  const cancelPreview = useSelectionStore((s) => s.cancelPreview);

  const disabled = saving || previewLoading;

  function handleUndo() {
    cancelPreview();
    undo();
  }

  function handleRedo() {
    cancelPreview();
    redo();
  }

  return (
    <div className="flex items-center gap-2">
      <button type="button" title="Undo (Ctrl+Z)" aria-label="Undo" disabled={!canUndo || disabled} onClick={handleUndo} className={buttonClass}>
        <Undo2 size={17} />
        <span className="hidden sm:inline">Undo</span>
      </button>

      <button type="button" title="Redo (Ctrl+Y)" aria-label="Redo" disabled={!canRedo || disabled} onClick={handleRedo} className={buttonClass}>
        <Redo2 size={17} />
        <span className="hidden sm:inline">Redo</span>
      </button>
    </div>
  );
}