// src/components/AdvancedSelection.jsx
import { useState } from "react";
import { CalendarRange, ChevronDown } from "lucide-react";
import useSelectionStore from "../store/useSelectionStore";
import useAvailabilityStore from "../store/useAvailabilityStore";
import { OVERWRITE } from "../utils/selectionUtils";
import { STATUS } from "../constants/availability";
import DateRangeSelector from "./DateRangeSelector";

export default function AdvancedSelection() {
  const [expanded, setExpanded] = useState(false);

  const overwrite = useSelectionStore((s) => s.overwrite);
  const setOverwrite = useSelectionStore((s) => s.setOverwrite);
  const previewLoading = useSelectionStore((s) => s.previewLoading);

  const status = useAvailabilityStore((s) => s.selectedStatus);
  const saving = useAvailabilityStore((s) => s.saving);

  const clearing = status === STATUS.CLEAR;
  const disabled = saving || previewLoading;

  return (
    <section className="overflow-hidden rounded-lg border border-app-border">
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((value) => !value)}
        className="flex w-full items-center gap-2 bg-app-surface-alt p-3 text-left text-sm font-medium hover:bg-app-hover"
      >
        <CalendarRange size={18} />
        Advanced selection

        <ChevronDown size={17} className={`ml-auto transition-transform ${expanded ? "rotate-180" : ""}`} />
      </button>

      {expanded && (
        <div className="flex flex-col gap-4 p-4">
          <fieldset disabled={disabled}>
            <legend className="mb-2 text-sm font-medium text-app-secondary">
              Bulk overwrite behaviour
            </legend>

            <div className="flex flex-col gap-2 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="overwrite-mode"
                  checked={clearing || overwrite === OVERWRITE.REPLACE}
                  onChange={() => setOverwrite(OVERWRITE.REPLACE)}
                />

                Replace my existing availability
              </label>

              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="overwrite-mode"
                  disabled={clearing || disabled}
                  checked={!clearing && overwrite === OVERWRITE.EMPTY_ONLY}
                  onChange={() => setOverwrite(OVERWRITE.EMPTY_ONLY)}
                />

                Only fill unspecified dates
              </label>
            </div>

            <p className="mt-2 text-xs text-app-muted">
              Applies to dragging, Shift-click and custom date ranges.
              Other users' availability will not be changed.
            </p>
          </fieldset>

          <div className="border-t border-app-border pt-4">
            <DateRangeSelector />
          </div>
        </div>
      )}
    </section>
  );
}