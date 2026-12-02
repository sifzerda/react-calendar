// src/components/CalendarHeader.jsx

import { format } from "date-fns";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import useCalendarStore from "../store/useCalendarStore";

const buttonClass =
  "flex items-center justify-center rounded-lg border border-gray-300 bg-white p-2 transition hover:bg-gray-100";

export default function CalendarHeader() {
  const currentMonth = useCalendarStore((s) => s.currentMonth);
  const previousMonth = useCalendarStore((s) => s.previousMonth);
  const nextMonth = useCalendarStore((s) => s.nextMonth);
  const goToToday = useCalendarStore((s) => s.goToToday);

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 p-4">
      <div className="flex items-center gap-3">
        <CalendarDays size={24} className="text-gray-600" />

        <h2 className="text-xl font-semibold sm:text-2xl">
          {format(currentMonth, "MMMM yyyy")}
        </h2>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={goToToday}
          className={`${buttonClass} px-4 text-sm`}
        >
          Today
        </button>

        <button
          type="button"
          onClick={previousMonth}
          className={buttonClass}
          aria-label="Previous month"
        >
          <ChevronLeft size={20} />
        </button>

        <button
          type="button"
          onClick={nextMonth}
          className={buttonClass}
          aria-label="Next month"
        >
          <ChevronRight size={20} />
        </button>
      </div>
    </header>
  );
}