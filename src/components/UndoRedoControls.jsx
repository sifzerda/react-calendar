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

  function handleAction(action) {
    cancelPreview();
    action();
  }
  return (
    <div className="flex items-center gap-2">
      {[
        { label: "Undo", shortcut: "Ctrl+Z", icon: Undo2, enabled: canUndo, action: undo },
        { label: "Redo", shortcut: "Ctrl+Y", icon: Redo2, enabled: canRedo, action: redo },
      ].map(({ label, shortcut, icon: Icon, enabled, action }) => (
        <button key={label} type="button" title={`${label} (${shortcut})`} aria-label={label} disabled={!enabled || disabled} onClick={() => handleAction(action)} className={buttonClass}>
          <Icon size={17} />
          <span className="hidden sm:inline">{label}</span>
        </button>
      ))}
    </div>
  );
}