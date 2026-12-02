// src/components/PartialAvailability.jsx
import useAvailabilityStore from "../store/useAvailabilityStore";
import { validAvailabilityTimes } from "../utils/availabilityUtils";
import { STATUS } from "../constants/availability";
import useSelectionStore from "../store/useSelectionStore";
export default function PartialAvailability() {
  const status = useAvailabilityStore((s) => s.selectedStatus);
  const startTime = useAvailabilityStore((s) => s.startTime);
  const endTime = useAvailabilityStore((s) => s.endTime);
  const setStartTime = useAvailabilityStore((s) => s.setStartTime);
  const setEndTime = useAvailabilityStore((s) => s.setEndTime);
  const cancelPreview = useSelectionStore((s) => s.cancelPreview);
  const saving = useAvailabilityStore((s) => s.saving);
  if (status !== STATUS.PARTIAL) return null;
  const invalid = !validAvailabilityTimes(status, startTime, endTime);
  const inputClass = "rounded-lg border border-app-border-strong bg-app-surface px-3 py-2 text-sm";
  return (
    <div className="rounded-lg border border-app-border bg-accent-soft p-3">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-sm">
          Available from

          <input
            type="time"
            value={startTime}
            disabled={saving}
            onChange={(e) => {
              cancelPreview();
              setStartTime(e.target.value);
            }}
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          Available until

          <input
            type="time"
            value={endTime}
            disabled={saving}
            onChange={(e) => {
              cancelPreview();
              setEndTime(e.target.value);
            }}
            className={inputClass}
          />
        </label>
      </div>

      {invalid && (
        <p role="alert" className="mt-2 text-sm text-danger">
          End time must be later than start time.
        </p>
      )}
    </div>
  );
}