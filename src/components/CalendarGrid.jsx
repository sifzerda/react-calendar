// src/components/CalendarGrid.jsx

import { useMemo } from "react";
import CalendarDay from "./CalendarDay";
import useCalendarStore from "../store/useCalendarStore";
import useUserStore from "../store/useUserStore";
import useAvailabilityStore from "../store/useAvailabilityStore";
import useCalendarSelection from "../hooks/useCalendarSelection";
import { getCalendarDays, WEEKDAYS } from "../utils/calendarUtils";
import { STATUS } from "../constants/availability";

export default function CalendarGrid() {
  const currentMonth = useCalendarStore((s) => s.currentMonth);
  const name = useUserStore((s) => s.name);

  const status = useAvailabilityStore((s) => s.selectedStatus);
  const startTime = useAvailabilityStore((s) => s.startTime);
  const endTime = useAvailabilityStore((s) => s.endTime);

  const days = useMemo(() => getCalendarDays(currentMonth), [currentMonth]);
  const selectionHandlers = useCalendarSelection();

  const canApply = Boolean(
    name.trim() &&
    (status !== STATUS.PARTIAL || (startTime && endTime && startTime < endTime))
  );

  return (
    <div>
      {!name.trim() && (
        <div className="border-y border-yellow-200 bg-yellow-50 px-4 py-2 text-sm text-yellow-800">
          Enter your name to begin marking your availability.
        </div>
      )}

      <div
        {...selectionHandlers}
        className={`grid grid-cols-7 items-stretch gap-px border-t border-gray-300 bg-gray-300 select-none
          ${canApply ? "touch-none" : "touch-auto"}`}
      >
        {WEEKDAYS.map((weekday) => (
          <div
            key={weekday}
            className="bg-gray-50 px-1 py-3 text-center text-xs font-semibold text-gray-600 sm:text-sm"
          >
            <span className="hidden lg:inline">{weekday}</span>
            <span className="lg:hidden">{weekday.slice(0, 3)}</span>
          </div>
        ))}

        {days.map((day) => (
          <CalendarDay key={day.id} day={day} />
        ))}
      </div>
    </div>
  );
}