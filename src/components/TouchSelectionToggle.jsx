// src/components/TouchSelectionToggle.jsx
import { Hand, MousePointer2 } from "lucide-react";
import useSelectionStore from "../store/useSelectionStore";
import useAvailabilityStore from "../store/useAvailabilityStore";

export default function TouchSelectionToggle() {
  const touchMode = useSelectionStore((s) => s.touchMode);
  const setTouchMode = useSelectionStore((s) => s.setTouchMode);
  const previewLoading = useSelectionStore((s) => s.previewLoading);
  const saving = useAvailabilityStore((s) => s.saving);

  const disabled = saving || previewLoading;

  function buttonClass(mode) {
    return `flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition-colors ${touchMode === mode ? "bg-accent text-white" : "text-app-secondary hover:bg-app-hover"} disabled:opacity-50`;
  }

  return (
    <section className="touch-selection-controls">
      <p className="mb-2 text-xs font-medium text-app-secondary">
        Touch selection
      </p>

      <div className="flex gap-1 rounded-lg border border-app-border bg-app-surface-alt p-1">
        <button type="button" disabled={disabled} aria-pressed={touchMode === "tap"} onClick={() => setTouchMode("tap")} className={buttonClass("tap")}>
          <Hand size={15} />
          Tap
        </button>

        <button type="button" disabled={disabled} aria-pressed={touchMode === "drag"} onClick={() => setTouchMode("drag")} className={buttonClass("drag")}>
          <MousePointer2 size={15} />
          Drag
        </button>
      </div>

      <p className="mt-2 text-xs text-app-muted">
        {touchMode === "tap"
          ? "Tap dates to edit. Swipe to scroll normally."
          : "Drag across dates to select multiple dates."}
      </p>
    </section>
  );
}