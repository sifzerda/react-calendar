// src/components/CalendarSettings.jsx
import { useState } from "react";
import { Settings, Palette, RotateCcw } from "lucide-react";
import useAvailabilityStore from "../store/useAvailabilityStore";
import useSelectionStore from "../store/useSelectionStore";
const menuItemClass = "flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-app-hover disabled:opacity-40";
export default function CalendarSettings() {
  const [open, setOpen] = useState(false);
  const [AppearanceDialog, setAppearanceDialog] = useState(null);
  const [appearanceLoading, setAppearanceLoading] = useState(false);
  const [appearanceError, setAppearanceError] = useState(false);
  const resetPreferences = useAvailabilityStore((s) => s.resetPreferences);
  const saving = useAvailabilityStore((s) => s.saving);

  async function openAppearance() {
    setOpen(false);
    setAppearanceLoading(true);
    setAppearanceError(false);
    try {
      const { default: Dialog } = await import("./AppearanceSettings");
      setAppearanceDialog(() => Dialog);
    } catch {
      setAppearanceError(true);
    } finally {
      setAppearanceLoading(false);
    }
  }

  function handleReset() {
    useSelectionStore.getState().cancelPreview();
    resetPreferences();
    setOpen(false);
  }
  return (
    <div className="relative">
      <button
        type="button"
        title="Settings"
        aria-label="Settings"
        aria-expanded={open}
        disabled={appearanceLoading}
        aria-busy={appearanceLoading}
        onClick={() => setOpen((value) => !value)}
        className="rounded-lg border border-app-border p-2 text-app-secondary hover:bg-app-hover"
      >
        <Settings size={20} />
      </button>

      {open && (
        <>
          <button type="button" aria-label="Close settings menu" className="fixed inset-0 z-20 cursor-default" onClick={() => setOpen(false)} />

          <div className="absolute right-0 top-full z-30 mt-2 w-64 rounded-lg border border-app-border bg-app-surface p-1 text-app-text shadow-lg">
            <button type="button" onClick={openAppearance} className={menuItemClass}>
              <Palette size={17} />
              Appearance
            </button>

            <button type="button" disabled={saving} onClick={handleReset} className={menuItemClass}>
              <RotateCcw size={17} />
              Reset availability preferences
            </button>
          </div>
        </>
      )}

      {appearanceLoading && <span role="status" className="sr-only">Loading appearance settings...</span>}
      {appearanceError && (
        <p role="alert" className="mt-2 text-xs text-danger">Unable to load appearance settings. Try again or refresh the page.</p>
      )}
      {AppearanceDialog && <AppearanceDialog onClose={() => setAppearanceDialog(null)} />}
    </div>
  );
}