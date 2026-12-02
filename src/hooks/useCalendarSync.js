// src/hooks/useCalendarSync.js

import { useEffect, useMemo } from "react";
import useCalendarStore from "../store/useCalendarStore";
import useAvailabilityStore from "../store/useAvailabilityStore";
import { getCalendarDays } from "../utils/calendarUtils";

export default function useCalendarSync() {
  const currentMonth = useCalendarStore((s) => s.currentMonth);
  const loadEntries = useAvailabilityStore((s) => s.loadEntries);
  const revision = useAvailabilityStore((s) => s.revision);

  const range = useMemo(() => {
    const days = getCalendarDays(currentMonth);

    return {
      startDate: days[0].id,
      endDate: days[days.length - 1].id,
    };
  }, [currentMonth]);

  useEffect(() => {
    loadEntries(range.startDate, range.endDate);
  }, [range, loadEntries, revision]);
}