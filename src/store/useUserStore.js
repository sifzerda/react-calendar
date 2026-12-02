// src/store/useUserStore.js
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { preferenceStorage } from "../utils/preferenceStorage";
import { getSession, ensureAuthenticated } from "../services/authService";
import { getProfile, saveProfile } from "../services/profileService";
import { getLegacyPreferences } from "../utils/migrationUtils";
const legacy = getLegacyPreferences();
let restorePromise = null;

async function loadIdentity(userId, get, set) {
  const profile = await getProfile(userId);
  set({
    userId,
    name: profile?.display_name ?? get().name,
    savedName: profile?.display_name ?? "",
    profileReady: Boolean(profile),
  });
}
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

      restoreIdentity: () => {
        if (!restorePromise) {
          restorePromise = Promise.resolve().then(async () => {
            try {
              const session = await getSession();
              if (session?.user) await loadIdentity(session.user.id, get, set);
            } catch (error) {
              set({ error: error.message || "Unable to restore identity." });
            }
          }).finally(() => {
            restorePromise = null;
          });
        }
        return restorePromise;
      },

      authenticate: async () => {
        if (get().authLoading) return false;
        set({ authLoading: true, error: null });

        try {
          const user = await ensureAuthenticated();
          await loadIdentity(user.id, get, set);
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
    }),
    {
      name: "availability-user-v2",
      storage: preferenceStorage(),
      version: 1,

      partialize: (state) => ({
        name: state.name,
      }),
    }
  )
);
export default useUserStore;