// src/constants/appearance.js
export const THEMES = Object.freeze({
  LIGHT: "light",
  DARK: "dark",
  SYSTEM: "system",
});

export const ACCENT_COLORS = Object.freeze({
  blue: { label: "Blue", color: "#2563eb" },
  purple: { label: "Purple", color: "#9333ea" },
  teal: { label: "Teal", color: "#0f766e" },
  green: { label: "Green", color: "#15803d" },
  orange: { label: "Orange", color: "#c2410c" },
  pink: { label: "Pink", color: "#be185d" },
  slate: { label: "Slate", color: "#475569" },
});

export const DENSITIES = Object.freeze({
  compact: {
    label: "Compact",
    description: "Smaller cells and reduced spacing",
  },
  comfortable: {
    label: "Comfortable",
    description: "Balanced spacing and readability",
  },
  spacious: {
    label: "Spacious",
    description: "Larger cells with additional space",
  },
});

export const DEFAULT_APPEARANCE = Object.freeze({
  theme: THEMES.SYSTEM,
  accent: "blue",
  density: "comfortable",
});