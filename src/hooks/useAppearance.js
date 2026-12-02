// src/hooks/useAppearance.js
import { useLayoutEffect } from "react";
import useAppearanceStore from "../store/useAppearanceStore";
import { ACCENT_COLORS, THEMES } from "../constants/appearance";

export default function useAppearance() {
  const theme = useAppearanceStore((s) => s.theme);
  const accent = useAppearanceStore((s) => s.accent);
  const density = useAppearanceStore((s) => s.density);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    function applyTheme() {
      const resolved = theme === THEMES.SYSTEM
        ? media.matches ? THEMES.DARK : THEMES.LIGHT
        : theme;

      root.dataset.theme = resolved;
      root.style.colorScheme = resolved;
    }

    applyTheme();

    if (theme === THEMES.SYSTEM) {
      media.addEventListener("change", applyTheme);

      return () => media.removeEventListener("change", applyTheme);
    }
  }, [theme]);

  useLayoutEffect(() => {
    const color = ACCENT_COLORS[accent]?.color ?? ACCENT_COLORS.blue.color;

    document.documentElement.style.setProperty("--app-accent", color);
  }, [accent]);

  useLayoutEffect(() => {
    document.documentElement.dataset.density = density;
  }, [density]);
}