// src/components/Calendar.jsx

import CalendarHeader from "./CalendarHeader";
import CalendarGrid from "./CalendarGrid";
import AvailabilityToolbar from "./AvailabilityToolbar";
import AvailabilityLegend from "./AvailabilityLegend";

export default function Calendar() {
  return (
    <section className="overflow-hidden rounded-xl border border-gray-300 bg-white shadow-sm">
      <AvailabilityToolbar />
      <CalendarHeader />
      <CalendarGrid />
      <AvailabilityLegend />
    </section>
  );
}