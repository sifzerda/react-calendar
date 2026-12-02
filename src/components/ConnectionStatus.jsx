// src/components/ConnectionStatus.jsx
import { WifiOff, Radio, LoaderCircle, AlertCircle, RefreshCw, Save } from "lucide-react";
import useOnlineStatus from "../hooks/useOnlineStatus";
import useAvailabilityStore from "../store/useAvailabilityStore";
import useConnectionStore, { CONNECTION } from "../store/useConnectionStore";

const CONFIG = {
  [CONNECTION.CONNECTING]: {
    label: "Connecting",
    icon: LoaderCircle,
    color: "text-gray-500",
    animate: true,
  },
  [CONNECTION.LIVE]: {
    label: "Live",
    icon: Radio,
    color: "text-green-600",
  },
  [CONNECTION.RECONNECTING]: {
    label: "Reconnecting",
    icon: RefreshCw,
    color: "text-orange-600",
    animate: true,
  },
  [CONNECTION.OFFLINE]: {
    label: "Offline",
    icon: WifiOff,
    color: "text-orange-600",
  },
  [CONNECTION.ERROR]: {
    label: "Sync failed",
    icon: AlertCircle,
    color: "text-red-600",
  },
};

export default function ConnectionStatus() {
  const online = useOnlineStatus();

  const connection = useConnectionStore((s) => s.status);
  const connectionError = useConnectionStore((s) => s.error);
  const lastSyncedAt = useConnectionStore((s) => s.lastSyncedAt);

  const loading = useAvailabilityStore((s) => s.loading);
  const refreshing = useAvailabilityStore((s) => s.refreshing);
  const saving = useAvailabilityStore((s) => s.saving);
  const loadError = useAvailabilityStore((s) => s.loadError);

  let config = CONFIG[connection];

  if (!online) {
    config = CONFIG[CONNECTION.OFFLINE];
  } else if (saving) {
    config = {
      label: "Saving",
      icon: Save,
      color: "text-blue-600",
    };
  } else if (loading) {
    config = {
      label: "Loading",
      icon: LoaderCircle,
      color: "text-gray-500",
      animate: true,
    };
  } else if (loadError) {
    config = CONFIG[CONNECTION.ERROR];
  } else if (refreshing && connection === CONNECTION.LIVE) {
    config = {
      label: "Syncing",
      icon: RefreshCw,
      color: "text-blue-600",
      animate: true,
    };
  }

  const Icon = config.icon;

  const title = loadError || connectionError || (
    lastSyncedAt
      ? `Last synchronised at ${new Date(lastSyncedAt).toLocaleTimeString()}`
      : config.label
  );

  return (
    <span
      role="status"
      title={title}
      className={`flex items-center gap-1.5 text-xs font-medium ${config.color}`}
    >
      <Icon size={15} className={config.animate ? "animate-spin" : ""} />
      {config.label}
    </span>
  );
}