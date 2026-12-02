// src/store/useCalendarStore.js

import { create } from "zustand";
import { addMonths, startOfMonth } from "date-fns";

const useCalendarStore = create((set) => ({
  currentMonth: startOfMonth(new Date()),

  previousMonth: () =>
    set((state) => ({
      currentMonth: addMonths(state.currentMonth, -1),
    })),

  nextMonth: () =>
    set((state) => ({
      currentMonth: addMonths(state.currentMonth, 1),
    })),

  goToToday: () =>
    set({
      currentMonth: startOfMonth(new Date()),
    }),

  setMonth: (date) =>
    set({
      currentMonth: startOfMonth(date),
    }),
}));

export default useCalendarStore;