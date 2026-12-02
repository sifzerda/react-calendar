// src/components/BulkOperationPreview.jsx
import { CalendarRange, Check, X, LoaderCircle, AlertCircle } from "lucide-react";
import useSelectionStore from "../store/useSelectionStore";
import useAvailabilityStore from "../store/useAvailabilityStore";
import useOnlineStatus from "../hooks/useOnlineStatus";
import { AVAILABILITY, STATUS } from "../constants/availability";

export default function BulkOperationPreview() {
  const preview = useSelectionStore((s) => s.preview);
  const loading = useSelectionStore((s) => s.previewLoading);
  const error = useSelectionStore((s) => s.previewError);

  const confirmPreview = useSelectionStore((s) => s.confirmPreview);
  const cancelPreview = useSelectionStore((s) => s.cancelPreview);

  const saving = useAvailabilityStore((s) => s.saving);
  const online = useOnlineStatus();

  if (!preview && !loading && !error) return null;

  const count = preview ? Object.keys(preview.changes).length : 0;
  const config = preview ? AVAILABILITY[preview.selectedStatus] : null;

  return (
    <section className="rounded-lg border border-blue-200 bg-blue-50 p-4">
      <div className="flex items-center gap-2 text-blue-900">
        <CalendarRange size={19} />
        <h3 className="text-sm font-semibold">Review bulk changes</h3>

        <button type="button" aria-label="Cancel preview" onClick={cancelPreview} className="ml-auto rounded p-1 hover:bg-blue-100">
          <X size={18} />
        </button>
      </div>

      {loading && (
        <div role="status" className="mt-3 flex items-center gap-2 text-sm text-blue-700">
          <LoaderCircle size={17} className="animate-spin" />
          Checking existing availability...
        </div>
      )}

      {error && (
        <div role="alert" className="mt-3 flex items-start gap-2 text-sm text-red-700">
          <AlertCircle size={17} className="shrink-0" />
          {error}
        </div>
      )}

      {preview && (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Selected dates", preview.dates.length],
              ["Will change", count],
              ["Preserved", preview.skipped],
              ["Unchanged", preview.unchanged],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg border border-blue-100 bg-white p-3">
                <p className="text-2xl font-semibold tabular-nums">{value}</p>
                <p className="text-xs text-gray-500">{label}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-gray-600">Selected availability:</span>

            <span className={`rounded px-2 py-1 ${config.background} ${config.text}`}>
              {config.label}

              {preview.selectedStatus === STATUS.PARTIAL && (
                <span className="ml-1">
                  {preview.startTime}–{preview.endTime}
                </span>
              )}
            </span>
          </div>

          <p className="mt-3 text-xs text-blue-800">
            {count
              ? "Changes will be added to your drafts. They will not be saved until you press Save changes."
              : "There are no availability changes to apply."}
          </p>

          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <button type="button" onClick={cancelPreview} className="rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm">
              Cancel
            </button>

            <button
              type="button"
              disabled={!count || loading || saving || !online}
              onClick={confirmPreview}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-40"
            >
              <Check size={17} />
              Apply to {count} {count === 1 ? "date" : "dates"}
            </button>
          </div>
        </>
      )}
    </section>
  );
}