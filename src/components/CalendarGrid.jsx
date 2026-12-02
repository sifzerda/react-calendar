// src/components/CalendarGrid.jsx
import { useMemo } from "react";
import CalendarDay from "./CalendarDay";
import useCalendarStore from "../store/useCalendarStore";
import useUserStore from "../store/useUserStore";
import useAvailabilityStore from "../store/useAvailabilityStore";
import useSelectionStore from "../store/useSelectionStore";
import useCalendarSelection from "../hooks/useCalendarSelection";
import useOnlineStatus from "../hooks/useOnlineStatus";
import { getCalendarDays, WEEKDAYS } from "../utils/calendarUtils";
import { STATUS } from "../constants/availability";

export default function CalendarGrid() {
  const currentMonth = useCalendarStore((s) => s.currentMonth);
  const isEditing = useCalendarStore((s) => s.isEditing);

  const userId = useUserStore((s) => s.userId);
  const name = useUserStore((s) => s.name);

  const status = useAvailabilityStore((s) => s.selectedStatus);
  const startTime = useAvailabilityStore((s) => s.startTime);
  const endTime = useAvailabilityStore((s) => s.endTime);
  const saving = useAvailabilityStore((s) => s.saving);
  const loading = useAvailabilityStore((s) => s.loading);
  const loadedRange = useAvailabilityStore((s) => s.loadedRange);

  const touchMode = useSelectionStore((s) => s.touchMode);
  const previewLoading = useSelectionStore((s) => s.previewLoading);

  const online = useOnlineStatus();

  const days = useMemo(() => getCalendarDays(currentMonth), [currentMonth]);
  const selectionHandlers = useCalendarSelection();

  const rangeReady = loadedRange?.startDate === days[0].id &&
    loadedRange?.endDate === days[days.length - 1].id;

  const canApply = Boolean(
    online && isEditing && userId && name.trim() &&
    !saving && !loading && !previewLoading && rangeReady &&
    (status !== STATUS.PARTIAL || (startTime && endTime && startTime < endTime))
  );

  const touchClass = canApply
    ? touchMode === "drag" ? "touch-none select-none" : "touch-pan-y select-none"
    : "touch-auto";

  return (
    <div className="min-w-0">
      {isEditing && !name.trim() && (
        <div className="border-y border-warning-border bg-warning-soft px-4 py-2 text-sm text-warning">
          Enter your name to begin marking availability.
        </div>
      )}

      {!online && (
        <div className="bg-warning-soft px-4 py-2 text-sm text-warning">
          You are offline. Editing is temporarily disabled.
        </div>
      )}

      <div
        {...selectionHandlers}
        aria-busy={loading}
        className={`calendar-grid ${touchClass} ${loading ? "opacity-60" : ""}`}
      >
        {WEEKDAYS.map((weekday) => (
          <div key={weekday} className="calendar-weekday">
            <span className="hidden lg:inline">{weekday}</span>
            <span className="lg:hidden">{weekday.slice(0, 3)}</span>
          </div>
        ))}

        {days.map((day) => (
          <CalendarDay key={day.id} day={day} canApply={canApply} />
        ))}
      </div>
    </div>
  );
}