// src/store/useSelectionStore.js
import { create } from "zustand";
import useAvailabilityStore from "./useAvailabilityStore";
import useCalendarStore from "./useCalendarStore";
import useUserStore from "./useUserStore";
import { fetchUserAvailability } from "../services/availabilityService";
import { validAvailabilityTimes } from "../utils/availabilityUtils";
import { STATUS } from "../constants/availability";
import { entriesEqual } from "../utils/conflictUtils";
import { normaliseDates, getEffectiveEntry, OVERWRITE, MAX_SELECTION_DAYS } from "../utils/selectionUtils";
let previewRequestId = 0;
const EMPTY_PREVIEW = Object.freeze({ preview: null, previewLoading: false, previewError: null });

function previewMatches(preview, state, user) {
  return preview.editRevision === state.editRevision &&
    preview.selectedStatus === state.selectedStatus &&
    preview.startTime === state.startTime &&
    preview.endTime === state.endTime &&
    preview.userId === user.userId && preview.name === user.name.trim();
}
const useSelectionStore = create((set, get) => ({
  highlightedDates: new Set(),
  anchorDate: null,

  overwrite: OVERWRITE.REPLACE,

  ...EMPTY_PREVIEW,
  touchMode: "tap",

  setTouchMode: (touchMode) => {
    if (!["tap", "drag"].includes(touchMode)) return;
    set({
      touchMode,
      highlightedDates: new Set(),
    });
  },

  setHighlightedDates: (dates) => set({ highlightedDates: new Set(dates) }),
  clearHighlight: () => {
    if (get().highlightedDates.size) set({ highlightedDates: new Set() });
  },
  setAnchorDate: (anchorDate) => {
    if (get().anchorDate !== anchorDate) set({ anchorDate });
  },

  setOverwrite: (overwrite) => {
    if (!Object.values(OVERWRITE).includes(overwrite)) return;

    previewRequestId++;
    set({
      overwrite,
      ...EMPTY_PREVIEW,
    });
  },

  cancelPreview: () => {
    previewRequestId++;
    const { preview, previewLoading, previewError } = get();
    if (preview || previewLoading || previewError) set(EMPTY_PREVIEW);
  },

  resetSelection: () => {
    previewRequestId++;
    set({
      highlightedDates: new Set(),
      anchorDate: null,
      ...EMPTY_PREVIEW,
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
    if (!validAvailabilityTimes(selectedStatus, startTime, endTime)) {
      set({ previewError: "Enter a valid availability time range." });
      return;
    }
    const overwrite = isClear ? OVERWRITE.REPLACE : get().overwrite;
    const snapshot = { userId: identity.userId, name: identity.name.trim(), selectedStatus, startTime, endTime, editRevision };
    const requestId = ++previewRequestId;
    set({ ...EMPTY_PREVIEW, previewLoading: true });

    try {
      const remote = await fetchUserAvailability(identity.userId, dates);
      if (requestId !== previewRequestId) return;
      const latest = useAvailabilityStore.getState();
      const user = useUserStore.getState();
      if (
        !useCalendarStore.getState().isEditing ||
        latest.saving ||
        !previewMatches(snapshot, latest, user)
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
        if (entriesEqual(existing, entry)) {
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
    if (!previewMatches(preview, state, user)) {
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
        !entriesEqual(remote[date], preview.confirmed[date])
      );
      if (changed) {
        const refresh = get().preparePreview(preview.dates);
        const refreshId = previewRequestId;
        await refresh;
        if (refreshId === previewRequestId && get().preview) {
          set({ previewError: "Saved availability changed. Review the updated preview." });
        }
        return false;
      }
      const latest = useAvailabilityStore.getState();
      const identity = useUserStore.getState();
      if (!previewMatches(preview, latest, identity)) {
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