// src/hooks/useCalendarSync.js
import { useEffect, useMemo } from "react";
import useCalendarStore from "../store/useCalendarStore";
import useRealtimeAvailability from "./useRealtimeAvailability";
import useOnlineStatus from "./useOnlineStatus";
import useParticipantStore from "../store/useParticipantStore";
import { getCalendarDays } from "../utils/calendarUtils";
export default function useCalendarSync() {
  const currentMonth = useCalendarStore((s) => s.currentMonth);
  const online = useOnlineStatus();
  const dates = useMemo(
    () => getCalendarDays(currentMonth).map((day) => day.id),
    [currentMonth]
  );

  const loadParticipants = useParticipantStore((s) => s.loadParticipants);

  useEffect(() => {
    if (!online) return;

    let lastRefresh = 0;

    function refresh() {
      const now = Date.now();
      if (document.visibilityState !== "hidden" && now - lastRefresh >= 5000) {
        lastRefresh = now;
        void loadParticipants();
      }
    }

    refresh();

    window.addEventListener("focus", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
    };
  }, [online, loadParticipants]);
  useRealtimeAvailability(dates, online);
}