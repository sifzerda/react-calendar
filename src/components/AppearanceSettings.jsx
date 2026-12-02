// src/components/AppearanceSettings.jsx
import { useEffect, useRef } from "react";
import { Sun, Moon, Monitor, Check, X, Palette, RotateCcw } from "lucide-react";
import useAppearanceStore from "../store/useAppearanceStore";
import { ACCENT_COLORS, DENSITIES } from "../constants/appearance";
const THEME_OPTIONS = [
  { id: "light", label: "Light", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
  { id: "system", label: "System", icon: Monitor },
];
const optionStyle = (active) => active ? "border-accent bg-accent-soft" : "border-app-border hover:bg-app-hover";

export default function AppearanceSettings({ onClose }) {
  const dialogRef = useRef(null);
  const theme = useAppearanceStore((s) => s.theme);
  const accent = useAppearanceStore((s) => s.accent);
  const density = useAppearanceStore((s) => s.density);
  const setTheme = useAppearanceStore((s) => s.setTheme);
  const setAccent = useAppearanceStore((s) => s.setAccent);
  const setDensity = useAppearanceStore((s) => s.setDensity);
  const resetAppearance = useAppearanceStore((s) => s.resetAppearance);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  function handleBackdrop(event) {
    if (event.target === dialogRef.current) onClose();
  }
  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="appearance-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={handleBackdrop}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-lg max-h-[90dvh] overflow-y-auto rounded-xl border border-app-border bg-app-surface p-0 text-app-text shadow-xl"
    >
      <div className="flex flex-col">
        <header className="flex items-center gap-3 border-b border-app-border p-4 sm:p-5">
          <Palette size={22} className="text-accent-text" />

          <h2 id="appearance-title" className="text-lg font-semibold">
            Appearance settings
          </h2>

          <button type="button" aria-label="Close settings" onClick={onClose} className="ml-auto rounded-md p-2 hover:bg-app-hover">
            <X size={20} />
          </button>
        </header>

        <div className="flex flex-col gap-6 p-4 sm:p-5">

          {/* THEME */}

          <section>
            <h3 className="mb-3 text-sm font-semibold">Theme</h3>

            <div className="grid grid-cols-3 gap-2">
              {THEME_OPTIONS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={theme === id}
                  onClick={() => setTheme(id)}
                  className={`flex flex-col items-center gap-2 rounded-lg border px-2 py-4 text-sm transition-colors ${optionStyle(theme === id)} ${theme === id ? "text-accent-text" : ""}`}
                >
                  <Icon size={23} />
                  {label}
                </button>
              ))}
            </div>
          </section>

          {/* ACCENT COLOUR */}

          <section>
            <h3 className="mb-3 text-sm font-semibold">Accent colour</h3>

            <div className="grid grid-cols-4 gap-3 sm:grid-cols-7">
              {Object.entries(ACCENT_COLORS).map(([id, config]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={accent === id}
                  aria-label={`${config.label} accent`}
                  onClick={() => setAccent(id)}
                  className="flex flex-col items-center gap-2"
                >
                  <span
                    style={{ backgroundColor: config.color }}
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-white ${accent === id ? "ring-2 ring-accent ring-offset-2 ring-offset-app-surface" : ""}`}
                  >
                    {accent === id && <Check size={19} />}
                  </span>

                  <span className="text-xs text-app-secondary">
                    {config.label}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* DENSITY */}

          <section>
            <h3 className="mb-3 text-sm font-semibold">Calendar density</h3>

            <div className="flex flex-col gap-2">
              {Object.entries(DENSITIES).map(([id, config]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={density === id}
                  onClick={() => setDensity(id)}
                  className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-colors ${optionStyle(density === id)}`}
                >
                  <div className="flex-1">
                    <p className="text-sm font-medium">{config.label}</p>
                    <p className="mt-1 text-xs text-app-muted">{config.description}</p>
                  </div>

                  {density === id && <Check size={18} className="text-accent-text" />}
                </button>
              ))}
            </div>
          </section>

          <p className="text-xs text-app-muted">
            Appearance settings are saved automatically on this device.
          </p>
        </div>

        <footer className="flex items-center justify-between gap-3 border-t border-app-border p-4 sm:p-5">
          <button type="button" onClick={resetAppearance} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-app-secondary hover:bg-app-hover">
            <RotateCcw size={16} />
            Reset appearance
          </button>

          <button type="button" onClick={onClose} className="rounded-lg bg-accent px-5 py-2 text-sm font-medium text-white hover:bg-accent-hover">
            Done
          </button>
        </footer>
      </div>
    </dialog>
  );
}