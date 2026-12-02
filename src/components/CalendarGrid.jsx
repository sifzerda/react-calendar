// src/components/CalendarGrid.jsx

import { useMemo } from "react";
import CalendarDay from "./CalendarDay";
import useCalendarStore from "../store/useCalendarStore";
import { getCalendarDays, WEEKDAYS } from "../utils/calendarUtils";

export default function CalendarGrid() {
  const currentMonth = useCalendarStore((s) => s.currentMonth);
  const days = useMemo(() => getCalendarDays(currentMonth), [currentMonth]);

  return (
    <div className="grid grid-cols-7 gap-px border-t border-gray-300 bg-gray-300">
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
  );
}