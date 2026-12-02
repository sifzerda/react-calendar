// src/components/AvailabilityEntry.jsx
import { memo } from "react";
import { AVAILABILITY, STATUS } from "../constants/availability";

function formatTime(time) {
  if (!time) return "";

  const [hours, minutes] = time.split(":").map(Number);
  const period = hours >= 12 ? "pm" : "am";

  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")}${period}`;
}

function AvailabilityEntry({ entry }) {
  const config = AVAILABILITY[entry.status];

  if (!config) return null;

  const Icon = config.icon;
  const isPartial = entry.status === STATUS.PARTIAL;

  const timeRange = isPartial
    ? `${formatTime(entry.startTime)}–${formatTime(entry.endTime)}`
    : "";

  return (
    <span
      title={`${entry.name} — ${config.label}${timeRange ? ` (${timeRange})` : ""}`}
      className={`availability-entry ${config.background} ${config.text}`}
    >
      <span className="flex w-full min-w-0 items-center justify-center gap-1">
        <Icon size={12} className="hidden shrink-0 sm:block" />

        <span className="availability-entry-name">
          {entry.name}
        </span>
      </span>

      {timeRange && (
        <span className="availability-entry-time">
          {timeRange}
        </span>
      )}
    </span>
  );
}

export default memo(AvailabilityEntry);