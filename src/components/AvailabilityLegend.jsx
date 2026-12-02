// src/components/AvailabilityLegend.jsx

import { AVAILABILITY, AVAILABILITY_STATUSES, STATUS } from "../constants/availability";

const visibleStatuses = AVAILABILITY_STATUSES.filter((status) => status !== STATUS.CLEAR);

export default function AvailabilityLegend() {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-gray-200 p-4">
      {visibleStatuses.map((status) => {
        const config = AVAILABILITY[status];

        return (
          <div key={status} className="flex items-center gap-2">
            <span className={`h-3.5 w-3.5 rounded-sm ${config.background}`} />

            <span className="text-xs text-gray-600 sm:text-sm">
              {config.label}
            </span>
          </div>
        );
      })}

      <div className="flex items-center gap-2">
        <span className="h-3.5 w-3.5 rounded-sm border border-gray-300 bg-white" />

        <span className="text-xs text-gray-600 sm:text-sm">
          Not specified
        </span>
      </div>
    </div>
  );
}