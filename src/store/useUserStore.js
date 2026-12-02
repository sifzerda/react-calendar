// src/store/useUserStore.js

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getSession, ensureAuthenticated } from "../services/authService";
import { getProfile, saveProfile } from "../services/profileService";
import { getLegacyPreferences } from "../utils/migrationUtils";

const legacy = getLegacyPreferences();

const useUserStore = create(
  persist(
    (set, get) => ({
      userId: null,
      name: legacy.name,
      savedName: "",
      profileReady: false,
      authLoading: false,
      error: null,

      setName: (name) => set({ name: name.slice(0, 40) }),

      restoreIdentity: async () => {
        try {
          const session = await getSession();

          if (!session?.user) return;

          const profile = await getProfile(session.user.id);

          set({
            userId: session.user.id,
            name: profile?.display_name ?? get().name,
            savedName: profile?.display_name ?? "",
            profileReady: Boolean(profile),
          });
        } catch (error) {
          set({ error: error.message });
        }
      },

      authenticate: async () => {
        if (get().authLoading) return false;

        set({ authLoading: true, error: null });

        try {
          const user = await ensureAuthenticated();
          const profile = await getProfile(user.id);

          set({
            userId: user.id,
            name: profile?.display_name ?? get().name,
            savedName: profile?.display_name ?? "",
            profileReady: Boolean(profile),
          });

          return true;
        } catch (error) {
          set({ error: error.message });
          return false;
        } finally {
          set({ authLoading: false });
        }
      },

      saveName: async () => {
        const { userId, name, savedName, profileReady } = get();

        if (!userId) throw new Error("Authentication required.");

        if (profileReady && name.trim() === savedName) return savedName;

        const profile = await saveProfile(userId, name);

        set({
          name: profile.display_name,
          savedName: profile.display_name,
          profileReady: true,
          error: null,
        });

        return profile.display_name;
      },

      discardNameChanges: () => {
        const { savedName, profileReady } = get();

        if (profileReady) set({ name: savedName });
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: "availability-user-v2",
      version: 1,

      partialize: (state) => ({
        name: state.name,
      }),
    }
  )
);

export default useUserStore;