// src/components/CalendarDay.jsx

export default function CalendarDay({ day }) {
  const background = day.isCurrentMonth ? "bg-white hover:bg-gray-50" : "bg-gray-100";

  return (
    <div
      className={`min-w-0 min-h-24 sm:min-h-32 lg:min-h-36 p-1 sm:p-2 transition-colors ${background}`}
    >
      <div className="flex items-center justify-between">
        <span
          className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-medium ${
            day.isToday
              ? "bg-blue-600 text-white"
              : day.isCurrentMonth
                ? "text-gray-900"
                : "text-gray-400"
          }`}
        >
          {day.day}
        </span>
      </div>

      <div className="mt-1 flex flex-col gap-1">
        {/* Availability entries will appear here */}
      </div>
    </div>
  );
}