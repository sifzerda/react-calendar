// src/store/useParticipantStore.js
import { create } from "zustand";
import { fetchParticipantIds } from "../services/profileService";

let requestId = 0;

const useParticipantStore = create((set, get) => ({
  participantIds: [],
  loading: false,
  ready: false,
  error: null,

  loadParticipants: async () => {
    const currentRequest = ++requestId;

    set({ loading: true, error: null });

    try {
      const participantIds = await fetchParticipantIds();

      if (currentRequest !== requestId) return;

      const previous = get().participantIds;
      const unchanged = previous.length === participantIds.length &&
        previous.every((id, index) => id === participantIds[index]);

      set({
        participantIds: unchanged ? previous : participantIds,
        ready: true,
      });
    } catch (error) {
      if (currentRequest !== requestId) return;

      set({ error: error.message, ready: false });
    } finally {
      if (currentRequest === requestId) {
        set({ loading: false });
      }
    }
  },
}));

export default useParticipantStore;