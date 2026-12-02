// src/components/CalendarGrid.jsx

import { useMemo } from "react";
import CalendarDay from "./CalendarDay";
import useCalendarStore from "../store/useCalendarStore";
import useUserStore from "../store/useUserStore";
import useAvailabilityStore from "../store/useAvailabilityStore";
import useCalendarSelection from "../hooks/useCalendarSelection";
import useOnlineStatus from "../hooks/useOnlineStatus";
import { getCalendarDays, WEEKDAYS } from "../utils/calendarUtils";
import { STATUS } from "../constants/availability";
import useSelectionStore from "../store/useSelectionStore";

export default function CalendarGrid() {
  const currentMonth = useCalendarStore((s) => s.currentMonth);
  const isEditing = useCalendarStore((s) => s.isEditing);
  const previewLoading = useSelectionStore((s) => s.previewLoading);
  const userId = useUserStore((s) => s.userId);
  const name = useUserStore((s) => s.name);

  const status = useAvailabilityStore((s) => s.selectedStatus);
  const startTime = useAvailabilityStore((s) => s.startTime);
  const endTime = useAvailabilityStore((s) => s.endTime);
  const saving = useAvailabilityStore((s) => s.saving);
  const loading = useAvailabilityStore((s) => s.loading);
  const loadedRange = useAvailabilityStore((s) => s.loadedRange);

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

  return (
    <div>
      {isEditing && !name.trim() && (
        <div className="border-y border-yellow-200 bg-yellow-50 px-4 py-2 text-sm text-yellow-800">
          Enter your name to begin marking availability.
        </div>
      )}

      {!online && (
        <div className="bg-orange-50 px-4 py-2 text-sm text-orange-700">
          You are offline. Editing is temporarily disabled.
        </div>
      )}

      <div
        {...selectionHandlers}
        aria-busy={loading}
        className={`grid grid-cols-7 items-stretch gap-px border-t border-gray-300 bg-gray-300 ${canApply ? "touch-none select-none" : "touch-auto"
          } ${loading ? "opacity-60" : ""}`}
      >
        {WEEKDAYS.map((weekday) => (
          <div key={weekday} className="bg-gray-50 px-1 py-3 text-center text-xs font-semibold text-gray-600 sm:text-sm">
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