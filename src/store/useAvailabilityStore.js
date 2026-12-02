import { create } from "zustand";
import { STATUS, AVAILABILITY } from "../constants/availability";

export const EMPTY_ENTRIES = Object.freeze({});

const useAvailabilityStore = create((set) => ({
  entries: {},

  selectedStatus: STATUS.AVAILABLE,

  startTime: "09:00",
  endTime: "17:00",

  setStatus: (selectedStatus) => {
    if (Object.hasOwn(AVAILABILITY, selectedStatus)) {
      set({ selectedStatus });
    }
  },

  setStartTime: (startTime) => set({ startTime }),

  setEndTime: (endTime) => set({ endTime }),

  applyAvailability: (dates, user) => {
    if (!user?.userId || !user.name?.trim()) return;

    set((state) => {
      const { selectedStatus, startTime, endTime } = state;
      const isPartial = selectedStatus === STATUS.PARTIAL;
      const isClear = selectedStatus === STATUS.CLEAR;

      if (isPartial && (!startTime || !endTime || startTime >= endTime)) {
        return state;
      }

      let nextEntries = null;

      for (const date of new Set(dates)) {
        const day = state.entries[date] ?? EMPTY_ENTRIES;
        const previous = day[user.userId];

        if (isClear) {
          if (!previous) continue;

          nextEntries ??= { ...state.entries };

          const updatedDay = { ...day };
          delete updatedDay[user.userId];

          if (Object.keys(updatedDay).length === 0) {
            delete nextEntries[date];
          } else {
            nextEntries[date] = updatedDay;
          }

          continue;
        }

        const entry = {
          userId: user.userId,
          name: user.name.trim(),
          status: selectedStatus,
          startTime: isPartial ? startTime : null,
          endTime: isPartial ? endTime : null,
        };

        if (
          previous?.name === entry.name &&
          previous?.status === entry.status &&
          previous?.startTime === entry.startTime &&
          previous?.endTime === entry.endTime
        ) {
          continue;
        }

        nextEntries ??= { ...state.entries };

        nextEntries[date] = {
          ...day,
          [user.userId]: entry,
        };
      }

      return nextEntries ? { entries: nextEntries } : state;
    });
  },

  renameUser: (userId, name) => {
    const trimmedName = name.trim();

    if (!trimmedName) return;

    set((state) => {
      let nextEntries = null;

      for (const [date, day] of Object.entries(state.entries)) {
        const entry = day[userId];

        if (!entry || entry.name === trimmedName) continue;

        nextEntries ??= { ...state.entries };

        nextEntries[date] = {
          ...day,
          [userId]: { ...entry, name: trimmedName },
        };
      }

      return nextEntries ? { entries: nextEntries } : state;
    });
  },
}));

export default useAvailabilityStore;