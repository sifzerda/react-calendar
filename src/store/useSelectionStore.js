// src/store/useSelectionStore.js
import { create } from "zustand";
import useAvailabilityStore from "./useAvailabilityStore";
import useCalendarStore from "./useCalendarStore";
import useUserStore from "./useUserStore";
import { fetchUserAvailability } from "../services/availabilityService";
import { STATUS } from "../constants/availability";
import { entrySignature } from "../utils/conflictUtils";
import { normaliseDates, getEffectiveEntry, OVERWRITE, MAX_SELECTION_DAYS } from "../utils/selectionUtils";

let previewRequestId = 0;

const useSelectionStore = create((set, get) => ({
  highlightedDates: new Set(),
  anchorDate: null,

  overwrite: OVERWRITE.REPLACE,

  preview: null,
  previewLoading: false,
  previewError: null,
  touchMode: "tap",

  setTouchMode: (touchMode) => {
    if (!["tap", "drag"].includes(touchMode)) return;

    set({
      touchMode,
      highlightedDates: new Set(),
    });
  },

  setHighlightedDates: (dates) => set({ highlightedDates: new Set(dates) }),
  clearHighlight: () => set({ highlightedDates: new Set() }),
  setAnchorDate: (anchorDate) => set({ anchorDate }),

  setOverwrite: (overwrite) => {
    if (!Object.values(OVERWRITE).includes(overwrite)) return;

    previewRequestId++;

    set({
      overwrite,
      preview: null,
      previewLoading: false,
      previewError: null,
    });
  },

  cancelPreview: () => {
    previewRequestId++;

    set({
      preview: null,
      previewLoading: false,
      previewError: null,
    });
  },

  resetSelection: () => {
    previewRequestId++;

    set({
      highlightedDates: new Set(),
      anchorDate: null,
      preview: null,
      previewLoading: false,
      previewError: null,
      touchMode: "tap",
    });
  },

  preparePreview: async (inputDates) => {
    const dates = normaliseDates(inputDates);
    const identity = useUserStore.getState();
    const state = useAvailabilityStore.getState();
    const { isEditing } = useCalendarStore.getState();

    if (!isEditing || state.saving || !navigator.onLine) return;
    if (!identity.userId || !identity.name.trim()) return;

    if (!dates.length || dates.length > MAX_SELECTION_DAYS) {
      set({ previewError: "Select between 1 and 366 valid dates." });
      return;
    }

    const { selectedStatus, startTime, endTime, editRevision } = state;
    const isPartial = selectedStatus === STATUS.PARTIAL;
    const isClear = selectedStatus === STATUS.CLEAR;

    if (isPartial && (!startTime || !endTime || startTime >= endTime)) {
      set({ previewError: "Enter a valid availability time range." });
      return;
    }

    const overwrite = isClear ? OVERWRITE.REPLACE : get().overwrite;
    const requestId = ++previewRequestId;

    set({
      preview: null,
      previewLoading: true,
      previewError: null,
    });

    try {
      const remote = await fetchUserAvailability(identity.userId, dates);

      if (requestId !== previewRequestId) return;

      const latest = useAvailabilityStore.getState();
      const user = useUserStore.getState();

      if (
        !useCalendarStore.getState().isEditing ||
        latest.saving ||
        latest.editRevision !== editRevision ||
        latest.selectedStatus !== selectedStatus ||
        latest.startTime !== startTime ||
        latest.endTime !== endTime ||
        user.userId !== identity.userId ||
        user.name.trim() !== identity.name.trim()
      ) {
        set({ previewError: "Editing settings changed. Generate the preview again." });
        return;
      }

      const changes = {};
      const confirmed = {};

      let skipped = 0;
      let unchanged = 0;

      const entry = isClear ? null : {
        userId: user.userId,
        name: user.name.trim(),
        status: selectedStatus,
        startTime: isPartial ? startTime : null,
        endTime: isPartial ? endTime : null,
      };

      for (const date of dates) {
        confirmed[date] = remote[date] ?? null;

        const existing = getEffectiveEntry(date, latest.drafts, confirmed);

        if (overwrite === OVERWRITE.EMPTY_ONLY && existing) {
          skipped++;
          continue;
        }

        if (entrySignature(existing) === entrySignature(entry)) {
          unchanged++;
          continue;
        }

        changes[date] = entry;
      }

      set({
        preview: {
          userId: user.userId,
          dates,
          changes,
          confirmed,
          selectedStatus,
          overwrite,
          startTime,
          endTime,
          name: user.name.trim(),
          editRevision,
          skipped,
          unchanged,
        },
      });
    } catch (error) {
      if (requestId === previewRequestId) {
        set({ previewError: error.message || "Unable to preview changes." });
      }
    } finally {
      if (requestId === previewRequestId) {
        set({ previewLoading: false });
      }
    }
  },

  confirmPreview: async () => {
    const { preview, previewLoading } = get();

    if (!preview || previewLoading || !navigator.onLine) return false;

    const state = useAvailabilityStore.getState();
    const user = useUserStore.getState();

    if (
      preview.editRevision !== state.editRevision ||
      preview.selectedStatus !== state.selectedStatus ||
      preview.startTime !== state.startTime ||
      preview.endTime !== state.endTime ||
      preview.userId !== user.userId ||
      preview.name !== user.name.trim()
    ) {
      set({
        preview: null,
        previewError: "Editing settings changed. Generate a new preview.",
      });

      return false;
    }

    const requestId = ++previewRequestId;

    set({ previewLoading: true, previewError: null });

    try {
      const remote = await fetchUserAvailability(preview.userId, preview.dates);

      if (requestId !== previewRequestId) return false;

      const changed = preview.dates.some((date) =>
        entrySignature(remote[date]) !== entrySignature(preview.confirmed[date])
      );

      if (changed) {
        await get().preparePreview(preview.dates);

        set({
          previewError: "Saved availability changed. Review the updated preview.",
        });

        return false;
      }

      const latest = useAvailabilityStore.getState();
      const identity = useUserStore.getState();

      if (
        latest.editRevision !== preview.editRevision ||
        latest.selectedStatus !== preview.selectedStatus ||
        latest.startTime !== preview.startTime ||
        latest.endTime !== preview.endTime ||
        identity.userId !== preview.userId ||
        identity.name.trim() !== preview.name
      ) {
        set({
          preview: null,
          previewError: "Editing settings changed. Generate a new preview.",
        });

        return false;
      }

      const success = latest.applyBulkChanges(preview);

      if (success) {
        set({ preview: null, previewError: null });
      }

      return success;
    } catch (error) {
      if (requestId === previewRequestId) {
        set({ previewError: error.message || "Unable to apply changes." });
      }

      return false;
    } finally {
      if (requestId === previewRequestId) {
        set({ previewLoading: false });
      }
    }
  },
}));

export default useSelectionStore;