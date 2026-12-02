// src/components/SaveControls.jsx

import { Save, X, LoaderCircle } from "lucide-react";
import useCalendarStore from "../store/useCalendarStore";
import useAvailabilityStore from "../store/useAvailabilityStore";
import useUserStore from "../store/useUserStore";
import useOnlineStatus from "../hooks/useOnlineStatus";
import useSelectionStore from "../store/useSelectionStore";

export default function SaveControls({ onSaved, onCancelled }) {
  const stopEditing = useCalendarStore((s) => s.stopEditing);

  const count = useAvailabilityStore((s) => Object.keys(s.drafts).length);
  const saving = useAvailabilityStore((s) => s.saving);
  const saveChanges = useAvailabilityStore((s) => s.saveChanges);
  const discardDrafts = useAvailabilityStore((s) => s.discardDrafts);

  const name = useUserStore((s) => s.name);
  const savedName = useUserStore((s) => s.savedName);
  const profileReady = useUserStore((s) => s.profileReady);
  const discardNameChanges = useUserStore((s) => s.discardNameChanges);
  const conflictCount = useAvailabilityStore((s) => Object.keys(s.conflicts).length);
  const hasPreview = useSelectionStore((s) => Boolean(s.preview));
  const previewLoading = useSelectionStore((s) => s.previewLoading);

  const online = useOnlineStatus();

  const nameChanged = !profileReady || name.trim() !== savedName;
  const dirty = count > 0 || nameChanged;

  async function handleSave() {
    const success = await saveChanges();

    if (success) {
      onSaved?.();
      stopEditing();
    }
  }

  function handleCancel() {
    if (saving) return;

    if ((dirty || hasPreview || previewLoading) && !window.confirm("Discard unsaved changes and selections? Previously saved changes will remain.")) {
      return;
    }

    discardDrafts();
    discardNameChanges();
    onCancelled?.();
    stopEditing();
  }

  const Icon = saving ? LoaderCircle : Save;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {count > 0 && (
        <span className="text-xs font-medium text-warning">
          {count} unsaved {count === 1 ? "date" : "dates"}
        </span>
      )}

      <button
        type="button"
        disabled={saving}
        onClick={handleCancel}
        className="flex items-center gap-2 rounded-lg border border-app-border-strong px-3 py-2 text-sm hover:bg-app-hover disabled:opacity-50"
      >
        <X size={16} />
        Cancel
      </button>

      <button
        type="button"
        disabled={
          saving ||
          !online ||
          !name.trim() ||
          !dirty ||
          conflictCount > 0 ||
          hasPreview ||
          previewLoading
        }
        onClick={handleSave}
        className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Icon size={17} className={saving ? "animate-spin" : ""} />

        {saving
          ? "Saving..."
          : conflictCount > 0
            ? "Resolve conflicts"
            : hasPreview || previewLoading
              ? "Review selection"
              : `Save changes${count ? ` (${count})` : ""}`}
      </button>
    </div>
  );
}