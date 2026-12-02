// src/hooks/useKeyboardShortcuts.js
import { useEffect } from "react";
import useCalendarStore from "../store/useCalendarStore";
import useAvailabilityStore from "../store/useAvailabilityStore";
import useSelectionStore from "../store/useSelectionStore";

function isEditableTarget(target) {
  return Boolean(
    target?.isContentEditable ||
    target?.closest?.("input, textarea, select, [contenteditable='true']")
  );
}

export default function useKeyboardShortcuts() {
  const isEditing = useCalendarStore((s) => s.isEditing);

  useEffect(() => {
    if (!isEditing) return;

    function handleKeyDown(event) {
      const availability = useAvailabilityStore.getState();
      const selection = useSelectionStore.getState();

      if (document.querySelector("dialog[open]")) return;
      if (availability.saving || event.defaultPrevented) return;

      if (event.key === "Escape" && (selection.preview || selection.previewLoading)) {
        event.preventDefault();
        selection.cancelPreview();
        selection.clearHighlight();
        return;
      }

      if (isEditableTarget(event.target) || selection.previewLoading) return;

      const modifier = event.ctrlKey || event.metaKey;

      if (!modifier || event.altKey) return;

      const key = event.key.toLowerCase();

      if (key === "z" && !event.shiftKey && availability.undoStack.length) {
        event.preventDefault();
        selection.cancelPreview();
        availability.undo();
      } else if (
        (key === "y" || (key === "z" && event.shiftKey)) &&
        availability.redoStack.length
      ) {
        event.preventDefault();
        selection.cancelPreview();
        availability.redo();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isEditing]);
}