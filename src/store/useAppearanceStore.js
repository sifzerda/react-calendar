// src/store/useAppearanceStore.js
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { THEMES, ACCENT_COLORS, DENSITIES, DEFAULT_APPEARANCE } from "../constants/appearance";
const useAppearanceStore = create(
  persist(
    (set, get) => ({
      ...DEFAULT_APPEARANCE,

      setTheme: (theme) => {
        if (theme !== get().theme && Object.values(THEMES).includes(theme)) set({ theme });
      },

      setAccent: (accent) => {
        if (accent !== get().accent && Object.hasOwn(ACCENT_COLORS, accent)) set({ accent });
      },

      setDensity: (density) => {
        if (density !== get().density && Object.hasOwn(DENSITIES, density)) set({ density });
      },

      resetAppearance: () => {
        if (Object.keys(DEFAULT_APPEARANCE).some((key) => get()[key] !== DEFAULT_APPEARANCE[key])) set(DEFAULT_APPEARANCE);
      },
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