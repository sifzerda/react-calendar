// src/store/useAppearanceStore.js
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { THEMES, ACCENT_COLORS, DENSITIES, DEFAULT_APPEARANCE } from "../constants/appearance";

const useAppearanceStore = create(
  persist(
    (set) => ({
      ...DEFAULT_APPEARANCE,

      setTheme: (theme) => {
        if (Object.values(THEMES).includes(theme)) set({ theme });
      },

      setAccent: (accent) => {
        if (Object.hasOwn(ACCENT_COLORS, accent)) set({ accent });
      },

      setDensity: (density) => {
        if (Object.hasOwn(DENSITIES, density)) set({ density });
      },

      resetAppearance: () => set(DEFAULT_APPEARANCE),
    }),
    {
      name: "availability-appearance",
      version: 1,

      partialize: ({ theme, accent, density }) => ({
        theme,
        accent,
        density,
      }),
    }
  )
);

export default useAppearanceStore;