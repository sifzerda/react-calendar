// src/hooks/useParticipants.js
import { useEffect } from "react";
import useParticipantStore from "../store/useParticipantStore";
import useOnlineStatus from "./useOnlineStatus";
export default function useParticipants() {
  const online = useOnlineStatus();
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
}