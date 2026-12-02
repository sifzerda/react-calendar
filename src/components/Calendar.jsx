// src/components/Calendar.jsx

import { useEffect, useState } from "react";
import { Eye, Pencil, UserRound, AlertCircle } from "lucide-react";

import CalendarHeader from "./CalendarHeader";
import CalendarGrid from "./CalendarGrid";
import AvailabilityToolbar from "./AvailabilityToolbar";
import AvailabilityLegend from "./AvailabilityLegend";
import EditModeToggle from "./EditModeToggle";
import CalendarSettings from "./CalendarSettings";
import ConnectionStatus from "./ConnectionStatus";
import SaveControls from "./SaveControls";
import LocalMigration from "./LocalMigration";
import ConflictWarning from "./ConflictWarning";

import useCalendarSync from "../hooks/useCalendarSync";
import useUnsavedChanges from "../hooks/useUnsavedChanges";
import useKeyboardShortcuts from "../hooks/useKeyboardShortcuts";

import useSelectionStore from "../store/useSelectionStore";
import useCalendarStore from "../store/useCalendarStore";
import useAvailabilityStore from "../store/useAvailabilityStore";
import useUserStore from "../store/useUserStore";

import { clearLegacyData } from "../utils/migrationUtils";
import { getCalendarDays } from "../utils/calendarUtils";

export default function Calendar() {
  const [imported, setImported] = useState(false);
  const [restoring, setRestoring] = useState(true);

  const isEditing = useCalendarStore((s) => s.isEditing);

  const name = useUserStore((s) => s.name);
  const savedName = useUserStore((s) => s.savedName);
  const restoreIdentity = useUserStore((s) => s.restoreIdentity);
  const authError = useUserStore((s) => s.error);

  const saveError = useAvailabilityStore((s) => s.error);
  const loadError = useAvailabilityStore((s) => s.loadError);
  const loadEntries = useAvailabilityStore((s) => s.loadEntries);
  const saving = useAvailabilityStore((s) => s.saving);

  const resetSelection = useSelectionStore((s) => s.resetSelection);

  const error = authError || saveError || loadError;
  const ModeIcon = isEditing ? Pencil : Eye;
  const displayName = isEditing ? name : savedName;

  /* -------------------- HOOKS -------------------- */

  useCalendarSync();
  useUnsavedChanges();
  useKeyboardShortcuts();

  /* -------------------- RESTORE IDENTITY -------------------- */

  useEffect(() => {
    let active = true;

    restoreIdentity().finally(() => {
      if (active) setRestoring(false);
    });

    return () => {
      active = false;
    };
  }, [restoreIdentity]);

  /* -------------------- EDITING SESSION -------------------- */

  function resetEditingSession() {
    setImported(false);
    resetSelection();
  }

  function handleSaved() {
    if (imported) clearLegacyData();

    resetEditingSession();
  }

  function handleCancelled() {
    resetEditingSession();
  }

  /* -------------------- RETRY LOADING -------------------- */

  async function retryLoading() {
    const days = getCalendarDays(useCalendarStore.getState().currentMonth);

    await loadEntries(days[0].id, days[days.length - 1].id, {
      background: true,
    });
  }

  /* -------------------- RENDER -------------------- */

  return (
    <section className="rounded-xl border border-gray-300 bg-white shadow-sm">

      {/* CALENDAR TOOLBAR */}

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-app-border p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-3 text-sm">

          <span className={`flex items-center gap-2 rounded-md px-2 py-1 ${isEditing ? "bg-accent-soft text-accent-text" : "bg-app-hover text-app-secondary"}`}>
            <ModeIcon size={15} />
            {isEditing ? "Edit mode" : "View mode"}
          </span>

          {displayName.trim() && (
            <span className="flex items-center gap-2 text-app-secondary">
              <UserRound size={16} />
              {displayName.trim()}
            </span>
          )}

          <ConnectionStatus />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isEditing ? (
            <SaveControls onSaved={handleSaved} onCancelled={handleCancelled} />
          ) : (
            !restoring && <EditModeToggle />
          )}

          <CalendarSettings />
        </div>
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div role="alert" className="flex items-start gap-2 border-b border-danger-border bg-danger-soft px-4 py-3 text-sm text-danger">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />

          <div className="flex-1">
            <p>{error}</p>

            {saveError && (
              <p className="mt-1 text-xs">
                Some changes may already have been saved. Your pending changes are retained so you can retry.
              </p>
            )}

            {loadError && (
              <button type="button" disabled={saving} onClick={retryLoading} className="mt-2 font-medium underline">
                Retry loading
              </button>
            )}
          </div>
        </div>
      )}

      {/* EDITING TOOLS */}

      {isEditing && (
        <>
          <ConflictWarning />
          <LocalMigration imported={imported} setImported={setImported} />
          <AvailabilityToolbar />
        </>
      )}

      {/* CALENDAR */}

      <CalendarHeader />
      <CalendarGrid />
      <AvailabilityLegend />

    </section>
  );
}