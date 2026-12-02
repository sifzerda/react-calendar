// src/components/AvailabilityToolbar.jsx

import useAvailabilityStore from "../store/useAvailabilityStore";
import { AVAILABILITY, AVAILABILITY_STATUSES } from "../constants/availability";
import UserInput from "./UserInput";
import PartialAvailability from "./PartialAvailability";
import DateRangeSelector from "./DateRangeSelector";

export default function AvailabilityToolbar() {
  const selectedStatus = useAvailabilityStore((s) => s.selectedStatus);
  const setStatus = useAvailabilityStore((s) => s.setStatus);

  return (
    <section className="flex flex-col gap-4 border-b border-gray-200 p-4">
      <UserInput />

      <div>
        <p className="mb-2 text-sm font-medium text-gray-700">
          Select availability
        </p>

        <div className="flex flex-wrap gap-2">
          {AVAILABILITY_STATUSES.map((status) => {
            const config = AVAILABILITY[status];
            const Icon = config.icon;
            const active = selectedStatus === status;

            return (
              <button
                key={status}
                type="button"
                aria-pressed={active}
                onClick={() => setStatus(status)}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition
                  ${config.background}
                  ${config.text}
                  ${config.hover}
                  ${active ? "ring-2 ring-gray-800 ring-offset-2" : "opacity-70 hover:opacity-100"}
                `}
              >
                <Icon size={17} />
                {config.label}
              </button>
            );
          })}
        </div>
      </div>

      <PartialAvailability />

      <DateRangeSelector />

      <p className="text-xs text-gray-500">
        Select a status, then click a date or drag across multiple dates.
      </p>
    </section>
  );
}
