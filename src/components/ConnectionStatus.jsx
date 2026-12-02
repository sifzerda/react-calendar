// src/components/ConnectionStatus.jsx

import { Wifi, WifiOff, LoaderCircle } from "lucide-react";
import useOnlineStatus from "../hooks/useOnlineStatus";
import useAvailabilityStore from "../store/useAvailabilityStore";

export default function ConnectionStatus() {
  const online = useOnlineStatus();
  const loading = useAvailabilityStore((s) => s.loading);
  const saving = useAvailabilityStore((s) => s.saving);

  if (!online) {
    return (
      <span className="flex items-center gap-1.5 text-xs text-orange-600">
        <WifiOff size={15} />
        Offline
      </span>
    );
  }

  if (loading || saving) {
    return (
      <span className="flex items-center gap-1.5 text-xs text-gray-500">
        <LoaderCircle size={15} className="animate-spin" />
        {saving ? "Saving..." : "Loading..."}
      </span>
    );
  }

  return (
    <span className="flex items-center gap-1.5 text-xs text-green-600">
      <Wifi size={15} />
      Online
    </span>
  );
}