// src/store/useAvailabilityStore.js

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { STATUS, AVAILABILITY } from "../constants/availability";
import { fetchAvailability, saveAvailability } from "../services/availabilityService";
import { getLegacyPreferences } from "../utils/migrationUtils";
import useUserStore from "./useUserStore";
import useCalendarStore from "./useCalendarStore";

export const EMPTY_ENTRIES = Object.freeze({});

export const DEFAULT_PREFERENCES = Object.freeze({
    selectedStatus: STATUS.AVAILABLE,
    startTime: "09:00",
    endTime: "17:00",
});

const legacy = getLegacyPreferences();

let loadRequestId = 0;

function entriesEqual(a, b) {
    return Boolean(
        a && b &&
        a.status === b.status &&
        a.startTime === b.startTime &&
        a.endTime === b.endTime
    );
}

const useAvailabilityStore = create(
    persist(
        (set, get) => ({
            entries: {},
            drafts: {},

            selectedStatus: Object.hasOwn(AVAILABILITY, legacy.selectedStatus)
                ? legacy.selectedStatus
                : STATUS.AVAILABLE,

            startTime: legacy.startTime,
            endTime: legacy.endTime,

            loading: false,
            saving: false,
            error: null,
            loadedRange: null,
            revision: 0,
            loadError: null,

            setStatus: (selectedStatus) => {
                if (Object.hasOwn(AVAILABILITY, selectedStatus)) {
                    set({ selectedStatus });
                }
            },

            setStartTime: (startTime) => set({ startTime }),

            setEndTime: (endTime) => set({ endTime }),

            resetPreferences: () => set(DEFAULT_PREFERENCES),

            clearError: () => set({ error: null }),

            loadEntries: async (startDate, endDate) => {
                const requestId = ++loadRequestId;

                set({
                    loading: true,
                    loadError: null,
                    loadedRange: null,
                });

                try {
                    const entries = await fetchAvailability(startDate, endDate);

                    if (requestId !== loadRequestId) return;

                    set({
                        entries,
                        loadedRange: { startDate, endDate },
                    });
                } catch (error) {
                    if (requestId === loadRequestId) {
                        set({ loadError: error.message });
                    }
                } finally {
                    if (requestId === loadRequestId) {
                        set({ loading: false });
                    }
                }
            },

            applyAvailability: (dates, user) => {
                const identity = useUserStore.getState();
                const { isEditing } = useCalendarStore.getState();

                if (!isEditing || get().saving || !navigator.onLine) return;

                if (
                    !user?.userId ||
                    user.userId !== identity.userId ||
                    !identity.name.trim()
                ) return;

                set((state) => {
                    const { selectedStatus, startTime, endTime } = state;
                    const isPartial = selectedStatus === STATUS.PARTIAL;

                    if (isPartial && (!startTime || !endTime || startTime >= endTime)) {
                        return state;
                    }

                    const drafts = { ...state.drafts };

                    for (const date of new Set(dates)) {
                        const existing = state.entries[date]?.[user.userId];

                        const dateLoaded = state.loadedRange &&
                            date >= state.loadedRange.startDate &&
                            date <= state.loadedRange.endDate;

                        if (selectedStatus === STATUS.CLEAR) {
                            if (dateLoaded && !existing) {
                                delete drafts[date];
                            } else {
                                drafts[date] = null;
                            }

                            continue;
                        }

                        const entry = {
                            userId: user.userId,
                            name: identity.name.trim(),
                            status: selectedStatus,
                            startTime: isPartial ? startTime : null,
                            endTime: isPartial ? endTime : null,
                        };

                        if (dateLoaded && entriesEqual(existing, entry)) {
                            delete drafts[date];
                        } else {
                            drafts[date] = entry;
                        }
                    }

                    return { drafts };
                });
            },

            importLegacyEntries: (entries) => {
                const { userId, name } = useUserStore.getState();

                if (!userId || !name.trim() || get().saving || !navigator.onLine) {
                    return false;
                }

                if (!useCalendarStore.getState().isEditing) return false;

                set((state) => {
                    const drafts = { ...state.drafts };

                    for (const [date, entry] of Object.entries(entries)) {
                        if (!Object.hasOwn(drafts, date)) {
                            drafts[date] = {
                                ...entry,
                                userId,
                                name: name.trim(),
                            };
                        }
                    }

                    return { drafts };
                });

                return true;
            },

            discardDrafts: () => {
                if (get().saving) return;

                set({
                    drafts: {},
                    error: null,
                });
            },

            saveChanges: async () => {
                const { userId, saveName } = useUserStore.getState();

                if (!userId || get().saving) return false;

                if (!useCalendarStore.getState().isEditing) return false;

                if (!navigator.onLine) {
                    set({ error: "You are offline. Reconnect before saving." });
                    return false;
                }

                const drafts = get().drafts;

                set({ saving: true, error: null });

                try {
                    const name = await saveName();

                    await saveAvailability(userId, drafts);

                    // Invalidate any older request still in progress.
                    loadRequestId++;

                    set((state) => {
                        const entries = { ...state.entries };

                        // Update the current user's saved display name.
                        for (const [date, day] of Object.entries(entries)) {
                            if (day[userId] && day[userId].name !== name) {
                                entries[date] = {
                                    ...day,
                                    [userId]: { ...day[userId], name },
                                };
                            }
                        }

                        // Update only dates in the currently loaded range.
                        for (const [date, draft] of Object.entries(drafts)) {
                            const range = state.loadedRange;

                            if (!range || date < range.startDate || date > range.endDate) {
                                continue;
                            }

                            const day = { ...entries[date] };

                            if (draft === null) {
                                delete day[userId];
                            } else {
                                day[userId] = { ...draft, name };
                            }

                            if (Object.keys(day).length) {
                                entries[date] = day;
                            } else {
                                delete entries[date];
                            }
                        }

                        return {
                            entries,
                            drafts: {},
                            loading: false,
                            revision: state.revision + 1,
                        };
                    });

                    return true;
                } catch (error) {
                    set((state) => ({
                        error: error.message,
                        revision: state.revision + 1,
                    }));

                    return false;
                } finally {
                    set({ saving: false });
                }
            },
        }),
        {
            name: "availability-preferences-v2",
            version: 1,

            partialize: (state) => ({
                selectedStatus: state.selectedStatus,
                startTime: state.startTime,
                endTime: state.endTime,
            }),
        }
    )
);

export default useAvailabilityStore;