import { create } from "zustand";

const useUserStore = create((set) => ({
  userId: crypto.randomUUID(),
  name: "",

  setName: (name) => set({ name: name.slice(0, 40) }),

  setUserId: (userId) => set({ userId }),

  clearName: () => set({ name: "" }),
}));

export default useUserStore;