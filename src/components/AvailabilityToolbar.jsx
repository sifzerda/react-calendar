// src/components/AvailabilityToolbar.jsx
import useAvailabilityStore from "../store/useAvailabilityStore";
import useSelectionStore from "../store/useSelectionStore";
import { AVAILABILITY, AVAILABILITY_STATUSES } from "../constants/availability";
import UserInput from "./UserInput";
import PartialAvailability from "./PartialAvailability";
import AdvancedSelection from "./AdvancedSelection";
import BulkOperationPreview from "./BulkOperationPreview";
import UndoRedoControls from "./UndoRedoControls";
import TouchSelectionToggle from "./TouchSelectionToggle";

export default function AvailabilityToolbar() {
  const selectedStatus = useAvailabilityStore((s) => s.selectedStatus);
  const setStatus = useAvailabilityStore((s) => s.setStatus);
  const saving = useAvailabilityStore((s) => s.saving);

  const cancelPreview = useSelectionStore((s) => s.cancelPreview);

  function selectStatus(status) {
    cancelPreview();
    setStatus(status);
  }

  return (
    <section className="flex flex-col gap-4 border-b border-app-border p-3 sm:p-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <UserInput />
        <UndoRedoControls />
      </div>

      <div>
        <p className="mb-2 text-sm font-medium text-app-secondary">
          Select availability
        </p>

        <div className="flex flex-wrap gap-2">
          {AVAILABILITY_STATUSES.map((status) => {
            const config = AVAILABILITY[status];
            const Icon = config.icon;
            const active = selectedStatus === status;

            return (
              <button
                key={status}
                type="button"
                disabled={saving}
                aria-pressed={active}
                onClick={() => selectStatus(status)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors sm:px-4 sm:text-sm ${config.background} ${config.text} ${config.hover} ${active ? "ring-2 ring-accent ring-offset-2 ring-offset-app-surface" : "opacity-75 hover:opacity-100"} disabled:opacity-40`}
              >
                <Icon size={16} />
                {config.label}
              </button>
            );
          })}
        </div>
      </div>

      <PartialAvailability />
      <TouchSelectionToggle />
      <AdvancedSelection />
      <BulkOperationPreview />

      <p className="text-xs text-app-muted">
        Select dates individually, drag across multiple dates or use Shift-click.
        Ctrl+Z to undo and Ctrl+Y to redo.
      </p>
    </section>
  );
}