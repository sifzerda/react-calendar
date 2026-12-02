// src/components/Calendar.jsx

import CalendarHeader from "./CalendarHeader";
import CalendarGrid from "./CalendarGrid";

export default function Calendar() {
  return (
    <section className="overflow-hidden rounded-xl border border-gray-300 bg-white shadow-sm">
      <CalendarHeader />
      <CalendarGrid />
    </section>
  );
}
