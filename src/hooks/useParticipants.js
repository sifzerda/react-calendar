// src/hooks/useParticipants.js
import { useEffect } from "react";
import useParticipantStore from "../store/useParticipantStore";
import useOnlineStatus from "./useOnlineStatus";

export default function useParticipants() {
  const online = useOnlineStatus();
  const loadParticipants = useParticipantStore((s) => s.loadParticipants);

  useEffect(() => {
    if (!online) return;

    function refresh() {
      if (document.visibilityState !== "hidden") {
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