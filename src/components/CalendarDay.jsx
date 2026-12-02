// src/components/CalendarDay.jsx

import { memo } from "react";
import AvailabilityEntry from "./AvailabilityEntry";
import useAvailabilityStore, { EMPTY_ENTRIES } from "../store/useAvailabilityStore";

function CalendarDay({ day }) {
  const entries = useAvailabilityStore((s) => s.entries[day.id] ?? EMPTY_ENTRIES);

  const background = day.isCurrentMonth
    ? "bg-white hover:bg-gray-50"
    : "bg-gray-100 hover:bg-gray-200";

  return (
    <button
      type="button"
      data-calendar-date={day.id}
      aria-label={`${day.id}, ${Object.keys(entries).length} availability entries`}
      aria-current={day.isToday ? "date" : undefined}
      className={`flex min-h-24 min-w-0 flex-col p-1 text-left transition-colors
        focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-blue-600
        sm:min-h-32 sm:p-2 lg:min-h-36 ${background}`}
    >
      <span
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-medium ${
          day.isToday
            ? "bg-blue-600 text-white"
            : day.isCurrentMonth
              ? "text-gray-900"
              : "text-gray-400"
        }`}
      >
        {day.day}
      </span>

      <span className="mt-1 flex w-full flex-col gap-1">
        {Object.values(entries).map((entry) => (
          <AvailabilityEntry key={entry.userId} entry={entry} />
        ))}
      </span>
    </button>
  );
}

export default memo(CalendarDay);