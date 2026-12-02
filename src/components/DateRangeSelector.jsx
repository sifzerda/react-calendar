// src/components/DateRangeSelector.jsx
import { useState } from "react";
import { CalendarRange } from "lucide-react";
import { format, startOfMonth, endOfMonth, differenceInCalendarDays, parseISO, isValid } from "date-fns";
import useCalendarStore from "../store/useCalendarStore";
import useUserStore from "../store/useUserStore";
import useAvailabilityStore from "../store/useAvailabilityStore";
import useSelectionStore from "../store/useSelectionStore";
import useOnlineStatus from "../hooks/useOnlineStatus";
import { STATUS } from "../constants/availability";
import { getDateRange, MAX_SELECTION_DAYS } from "../utils/selectionUtils";

const inputClass = "rounded-lg border border-app-border-strong bg-app-surface px-3 py-2 text-sm";

export default function DateRangeSelector() {
  const currentMonth = useCalendarStore((s) => s.currentMonth);
  const isEditing = useCalendarStore((s) => s.isEditing);

  const [startDate, setStartDate] = useState(() =>
    format(startOfMonth(currentMonth), "yyyy-MM-dd")
  );

  const [endDate, setEndDate] = useState(() =>
    format(endOfMonth(currentMonth), "yyyy-MM-dd")
  );

  const userId = useUserStore((s) => s.userId);
  const name = useUserStore((s) => s.name);

  const status = useAvailabilityStore((s) => s.selectedStatus);
  const startTime = useAvailabilityStore((s) => s.startTime);
  const endTime = useAvailabilityStore((s) => s.endTime);
  const saving = useAvailabilityStore((s) => s.saving);
  const loading = useAvailabilityStore((s) => s.loading);

  const previewLoading = useSelectionStore((s) => s.previewLoading);
  const preparePreview = useSelectionStore((s) => s.preparePreview);
  const cancelPreview = useSelectionStore((s) => s.cancelPreview);

  const online = useOnlineStatus();

  const start = parseISO(startDate);
  const end = parseISO(endDate);

  const validDates = isValid(start) && isValid(end) && start <= end;
  const count = validDates ? differenceInCalendarDays(end, start) + 1 : 0;

  const validTimes = status !== STATUS.PARTIAL ||
    Boolean(startTime && endTime && startTime < endTime);

  const canApply = Boolean(
    online && isEditing && userId && name.trim() &&
    !saving && !loading && !previewLoading &&
    validDates && validTimes && count <= MAX_SELECTION_DAYS
  );

  function handlePreview() {
    if (!canApply) return;

    void preparePreview(getDateRange(startDate, endDate));
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 text-sm font-medium text-app-secondary">
        <CalendarRange size={17} />
        Custom date range
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-sm">
          Start date

          <input
            type="date"
            value={startDate}
            onChange={(event) => {
              const value = event.target.value;

              cancelPreview();
              setStartDate(value);

              if (endDate && endDate < value) setEndDate(value);
            }}
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          End date

          <input
            type="date"
            value={endDate}
            min={startDate || undefined}
            onChange={(event) => {
              cancelPreview();
              setEndDate(event.target.value);
            }}
            className={inputClass}
          />
        </label>

        <button
          type="button"
          disabled={!canApply}
          onClick={handlePreview}
          className="rounded-lg bg-gray-900 px-4 py-2 text-sm text-white hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Preview {count > 0 ? `(${count} days)` : ""}
        </button>
      </div>

      {count > MAX_SELECTION_DAYS && (
        <p role="alert" className="text-sm text-danger">
          Select a maximum of {MAX_SELECTION_DAYS} days at a time.
        </p>
      )}
    </div>
  );
}