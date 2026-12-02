// src/components/AvailabilityLegend.jsx
import { memo } from "react";
import { CheckCircle2 } from "lucide-react";
import { AVAILABILITY, AVAILABILITY_STATUSES, STATUS } from "../constants/availability";
const visibleStatuses = AVAILABILITY_STATUSES.filter((status) => status !== STATUS.CLEAR);
function AvailabilityLegend() {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-app-border p-4">
      {visibleStatuses.map((status) => {
        const config = AVAILABILITY[status];
        return (
          <div key={status} className="flex items-center gap-2">
            <span className={`h-3.5 w-3.5 rounded-sm ${config.background}`} />

            <span className="text-xs text-app-secondary sm:text-sm">
              {config.label}
            </span>
          </div>
        );
      })}

      <div className="flex items-center gap-2">
        <span className="h-3.5 w-3.5 rounded-sm border border-app-border-strong bg-app-surface" />
        <span className="text-xs text-app-secondary sm:text-sm">
          Not specified
        </span>
      </div>

      <div className="flex items-center gap-2">
        <CheckCircle2 size={15} className="text-success" />
        <span className="text-xs text-app-secondary sm:text-sm">
          Everyone available
        </span>
      </div>
    </div>
  );
}

export default memo(AvailabilityLegend);
