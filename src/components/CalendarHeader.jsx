// src/components/CalendarHeader.jsx
import { memo } from "react";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { format } from "date-fns";
import useCalendarStore from "../store/useCalendarStore";
const buttonClass = "flex shrink-0 items-center justify-center rounded-lg border border-app-border p-2 text-app-secondary transition-colors hover:bg-app-hover";
function CalendarHeader() {
  const currentMonth = useCalendarStore((s) => s.currentMonth);
  const previousMonth = useCalendarStore((s) => s.previousMonth);
  const nextMonth = useCalendarStore((s) => s.nextMonth);
  const goToToday = useCalendarStore((s) => s.goToToday);
  return (
    <header className="flex flex-wrap items-center justify-between gap-2 p-3 sm:p-4">
      <div className="flex min-w-0 items-center gap-2">
        <CalendarDays size={22} className="hidden shrink-0 text-accent-text sm:block" />

        <h2 className="text-base font-semibold text-app-text sm:text-xl">
          {format(currentMonth, "MMMM yyyy")}
        </h2>
      </div>

      <div className="flex items-center gap-1.5">
        <button type="button" aria-label="Previous month" onClick={previousMonth} className={buttonClass}>
          <ChevronLeft size={19} />
        </button>

        <button type="button" onClick={goToToday} className={`${buttonClass} px-3 text-xs font-medium sm:text-sm`}>
          Today
        </button>

        <button type="button" aria-label="Next month" onClick={nextMonth} className={buttonClass}>
          <ChevronRight size={19} />
        </button>
      </div>
    </header>
  );
}

export default memo(CalendarHeader);
