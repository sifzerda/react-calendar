// src/components/ConflictWarning.jsx
import { AlertTriangle, Check, RotateCcw } from "lucide-react";
import { format, parseISO } from "date-fns";
import useAvailabilityStore from "../store/useAvailabilityStore";
import { AVAILABILITY, STATUS } from "../constants/availability";

function EntrySummary({ entry }) {
  if (!entry) {
    return (
      <span className="rounded-md border border-app-border-strong bg-app-surface px-2 py-1 text-xs text-app-secondary">
        Not specified
      </span>
    );
  }
  const config = AVAILABILITY[entry.status];
  return (
    <span className={`rounded-md px-2 py-1 text-xs ${config.background} ${config.text}`}>
      {config.label}

      {entry.status === STATUS.PARTIAL && (
        <span className="ml-1">
          {entry.startTime}–{entry.endTime}
        </span>
      )}
    </span>
  );
}
export default function ConflictWarning() {
  const conflicts = useAvailabilityStore((s) => s.conflicts);
  const resolveConflict = useAvailabilityStore((s) => s.resolveConflict);
  const saving = useAvailabilityStore((s) => s.saving);
  const dates = Object.keys(conflicts).sort();
  if (!dates.length) return null;
  return (
    <section role="alert" className="mx-4 my-3 rounded-lg border border-warning-border bg-warning-soft p-4">
      <div className="flex items-center gap-2 text-warning">
        <AlertTriangle size={20} />

        <h3 className="font-semibold">
          Conflicting changes ({dates.length})
        </h3>
      </div>

      <p className="mt-2 text-sm text-warning">
        Saved availability differs from your pending changes.
        Choose which version you want to keep before saving.
      </p>

      <div className="mt-4 flex max-h-80 flex-col gap-2 overflow-y-auto">
        {dates.map((date) => {
          const conflict = conflicts[date];
          return (
            <div key={date} className="rounded-lg border border-warning-border bg-app-surface p-3">
              <p className="mb-3 text-sm font-semibold">
                {format(parseISO(date), "EEE, d MMM yyyy")}
              </p>

              <div className="flex flex-wrap items-center gap-4">
                {[
                  { label: "Your change", entry: conflict.local },
                  { label: "Saved version", entry: conflict.remote },
                ].map(({ label, entry }) => (
                  <div key={label} className="flex flex-col gap-1">
                    <span className="text-xs text-app-muted">{label}</span>
                    <EntrySummary entry={entry} />
                  </div>
                ))}

                <div className="ml-auto flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => resolveConflict(date, "local")}
                    className="flex items-center gap-1.5 rounded-md bg-accent px-3 py-2 text-xs text-white hover:bg-accent-hover disabled:opacity-50"
                  >
                    <Check size={14} />
                    Keep mine
                  </button>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => resolveConflict(date, "remote")}
                    className="flex items-center gap-1.5 rounded-md border border-app-border-strong px-3 py-2 text-xs hover:bg-app-hover disabled:opacity-50"
                  >
                    <RotateCcw size={14} />
                    Use saved
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}