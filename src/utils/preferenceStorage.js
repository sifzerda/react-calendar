import { createJSONStorage } from "zustand/middleware";

// Each store persists a flat object of primitive preferences only.
export function preferenceStorage() {
  const storage = createJSONStorage(() => localStorage);
  if (!storage) return undefined;

  let previous;
  return {
    getItem(name) {
      previous = storage.getItem(name);
      return previous;
    },
    setItem(name, value) {
      const keys = Object.keys(value.state);
      if (previous?.state && previous.version === value.version &&
          keys.length === Object.keys(previous.state).length &&
          keys.every((key) => Object.hasOwn(previous.state, key) && Object.is(previous.state[key], value.state[key]))) return;

      storage.setItem(name, value);
      previous = value;
    },
    removeItem(name) {
      storage.removeItem(name);
      previous = undefined;
    },
  };
}
