// src/hooks/useCalendarSync.js
import { useMemo } from "react";
import useCalendarStore from "../store/useCalendarStore";
import useRealtimeAvailability from "./useRealtimeAvailability";
import useOnlineStatus from "./useOnlineStatus";
import { getCalendarDays } from "../utils/calendarUtils";

export default function useCalendarSync() {
  const currentMonth = useCalendarStore((s) => s.currentMonth);
  const online = useOnlineStatus();
  const dates = useMemo(() => getCalendarDays(currentMonth).map((day) => day.id), [currentMonth]);

  useRealtimeAvailability(dates, online);
}