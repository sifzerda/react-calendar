// src/components/AvailabilityEntry.jsx

import { memo } from "react";
import { AVAILABILITY, STATUS } from "../constants/availability";

function formatTime(time) {
  if (!time) return "";

  const [hours, minutes] = time.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";

  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${period}`;
}

function AvailabilityEntry({ entry }) {
  const config = AVAILABILITY[entry.status];

  if (!config || entry.status === STATUS.CLEAR) return null;

  const Icon = config.icon;
  const partial = entry.status === STATUS.PARTIAL;

  const timeRange = partial
    ? `${formatTime(entry.startTime)} – ${formatTime(entry.endTime)}`
    : "";

  return (
    <span
      title={`${entry.name}: ${config.label}${partial ? ` (${timeRange})` : ""}`}
      className={`block w-full rounded-sm px-1.5 py-1 text-center text-xs
        ${config.background} ${config.text}`}
    >
      <span className="flex items-center justify-center gap-1">
        <Icon size={12} className="hidden shrink-0 sm:block" />

        <span className="min-w-0 break-words font-medium">
          {entry.name}
        </span>
      </span>

      {partial && (
        <span className="mt-0.5 block break-words text-[10px]">
          {timeRange}
        </span>
      )}
    </span>
  );
}

export default memo(AvailabilityEntry);