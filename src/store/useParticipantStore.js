// src/store/useParticipantStore.js
import { create } from "zustand";
import { fetchParticipantIds } from "../services/identityService";
let pendingRequest = null;
let refreshQueued = false;
const useParticipantStore = create((set, get) => ({
  participantIds: [],
  loading: false,
  ready: false,
  error: null,

  loadParticipants: (catchUp = false) => {
    if (pendingRequest) {
      if (catchUp) refreshQueued = true;
      return pendingRequest;
    }

    // Assign the shared promise before notifying subscribers or starting I/O.
    pendingRequest = Promise.resolve().then(async () => {
      set({ loading: true, error: null });

      try {
        do {
          refreshQueued = false;
          try {
            const participantIds = await fetchParticipantIds();
            const previous = get().participantIds;
            const unchanged = previous.length === participantIds.length &&
              previous.every((id, index) => id === participantIds[index]);
            set({ participantIds: unchanged ? previous : participantIds, ready: true, error: null });
          } catch (error) {
            set({ error: error.message, ready: false });
          }
        } while (refreshQueued && navigator.onLine);
      } finally {
        pendingRequest = null;
        refreshQueued = false;
        set({ loading: false });
      }
    });

    return pendingRequest;
  },
}));
export default useParticipantStore;