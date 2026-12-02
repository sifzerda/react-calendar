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
        {[
          { mode: "tap", label: "Tap", icon: Hand },
          { mode: "drag", label: "Drag", icon: MousePointer2 },
        ].map(({ mode, label, icon: Icon }) => (
          <button key={mode} type="button" disabled={disabled} aria-pressed={touchMode === mode} onClick={() => setTouchMode(mode)} className={buttonClass(mode)}>
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      <p className="mt-2 text-xs text-app-muted">
        {touchMode === "tap"
          ? "Tap dates to edit. Swipe to scroll normally."
          : "Drag across dates to select multiple dates."}
      </p>
    </section>
  );
}