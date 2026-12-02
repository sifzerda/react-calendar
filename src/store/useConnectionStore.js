// src/store/useConnectionStore.js
import { create } from "zustand";

export const CONNECTION = Object.freeze({
  CONNECTING: "connecting",
  LIVE: "live",
  RECONNECTING: "reconnecting",
  OFFLINE: "offline",
  ERROR: "error",
});

const useConnectionStore = create((set) => ({
  status: CONNECTION.CONNECTING,
  error: null,
  lastSyncedAt: null,

  setStatus: (status, error = null) => set({ status, error }),
  markSynced: () => set({ lastSyncedAt: Date.now() }),
}));

export default useConnectionStore;