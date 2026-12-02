// src/store/useAvailabilityStore.js

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { STATUS, AVAILABILITY } from "../constants/availability";
import { fetchAvailability, fetchUserAvailability, saveAvailability } from "../services/availabilityService";
import { getLegacyPreferences } from "../utils/migrationUtils";
import { entrySignature, findConflicts } from "../utils/conflictUtils";
import useUserStore from "./useUserStore";
import useCalendarStore from "./useCalendarStore";
import useConnectionStore from "./useConnectionStore";

export const EMPTY_ENTRIES = Object.freeze({});

export const DEFAULT_PREFERENCES = Object.freeze({
    selectedStatus: STATUS.AVAILABLE,
    startTime: "09:00",
    endTime: "17:00",
});

const legacy = getLegacyPreferences();

let loadRequestId = 0;

function entriesEqual(a, b) {
    return entrySignature(a) === entrySignature(b);
}

function isDateLoaded(date, range) {
    return Boolean(range && date >= range.startDate && date <= range.endDate);
}

function sameRange(range, startDate, endDate) {
    return range?.startDate === startDate && range?.endDate === endDate;
}

/* -------------------- PRESERVE REFERENCES -------------------- */

function reconcileEntries(previous, incoming) {
    const entries = {};

    for (const [date, incomingDay] of Object.entries(incoming)) {
        const previousDay = previous[date];

        if (!previousDay) {
            entries[date] = incomingDay;
            continue;
        }

        let unchanged = Object.keys(previousDay).length === Object.keys(incomingDay).length;
        const day = {};

        for (const [userId, entry] of Object.entries(incomingDay)) {
            const existing = previousDay[userId];

            if (existing && existing.name === entry.name && entriesEqual(existing, entry)) {
                day[userId] = existing;
            } else {
                day[userId] = entry;
                unchanged = false;
            }
        }

        entries[date] = unchanged ? previousDay : day;
    }

    return entries;
}

/* -------------------- CONFLICT DETECTION -------------------- */

function getVisibleConflicts(state, entries, range, userId) {
    const conflicts = { ...state.conflicts };
    const drafts = {};
    const confirmed = {};

    for (const [date, draft] of Object.entries(state.drafts)) {
        if (!isDateLoaded(date, range)) continue;

        delete conflicts[date];

        drafts[date] = draft;
        confirmed[date] = entries[date]?.[userId] ?? null;
    }

    return {
        ...conflicts,
        ...findConflicts(drafts, state.baselines, confirmed),
    };
}

/* -------------------- DRAFT CREATION -------------------- */

function stageEntries(state, changes, userId) {
    const drafts = { ...state.drafts };
    const baselines = { ...state.baselines };
    const conflicts = { ...state.conflicts };

    for (const [date, entry] of Object.entries(changes)) {
        const loaded = isDateLoaded(date, state.loadedRange);
        const existing = state.entries[date]?.[userId] ?? null;

        if (!Object.hasOwn(drafts, date)) {
            if (loaded) baselines[date] = existing;
        }

        if (loaded && entriesEqual(existing, entry)) {
            delete drafts[date];
            delete baselines[date];
            delete conflicts[date];
            continue;
        }

        drafts[date] = entry;
    }

    return {
        drafts,
        baselines,
        conflicts: getVisibleConflicts(
            { drafts, baselines, conflicts },
            state.entries,
            state.loadedRange,
            userId
        ),
    };
}

/* -------------------- STORE -------------------- */

const useAvailabilityStore = create(
    persist(
        (set, get) => ({
            entries: {},
            drafts: {},
            baselines: {},
            conflicts: {},

            selectedStatus: Object.hasOwn(AVAILABILITY, legacy.selectedStatus)
                ? legacy.selectedStatus
                : STATUS.AVAILABLE,

            startTime: legacy.startTime,
            endTime: legacy.endTime,

            loading: false,
            refreshing: false,
            saving: false,

            error: null,
            loadError: null,
            loadedRange: null,
            revision: 0,

            /* -------------------- PREFERENCES -------------------- */

            setStatus: (selectedStatus) => {
                if (Object.hasOwn(AVAILABILITY, selectedStatus)) {
                    set({ selectedStatus });
                }
            },

            setStartTime: (startTime) => set({ startTime }),

            setEndTime: (endTime) => set({ endTime }),

            resetPreferences: () => set(DEFAULT_PREFERENCES),

            clearError: () => set({ error: null }),

            /* -------------------- LOAD ENTRIES -------------------- */

            loadEntries: async (startDate, endDate, options = {}) => {
                if (!navigator.onLine) return false;

                if (get().saving) return false;

                const requestId = ++loadRequestId;
                const background = options.background && sameRange(get().loadedRange, startDate, endDate);

                set({
                    loading: !background,
                    refreshing: Boolean(background),
                    loadError: null,
                    ...(background ? {} : { loadedRange: null }),
                });

                try {
                    const incoming = await fetchAvailability(startDate, endDate);

                    if (requestId !== loadRequestId) return false;

                    const range = { startDate, endDate };
                    const { userId } = useUserStore.getState();

                    set((state) => {
                        const entries = reconcileEntries(state.entries, incoming);

                        return {
                            entries,
                            loadedRange: range,
                            conflicts: getVisibleConflicts(state, entries, range, userId),
                        };
                    });

                    useConnectionStore.getState().markSynced();

                    return true;
                } catch (error) {
                    if (requestId === loadRequestId) {
                        set({ loadError: error.message });
                    }

                    return false;
                } finally {
                    if (requestId === loadRequestId) {
                        set({ loading: false, refreshing: false });
                    }
                }
            },

            /* -------------------- APPLY AVAILABILITY -------------------- */

            applyAvailability: (dates, user) => {
                const identity = useUserStore.getState();
                const { isEditing } = useCalendarStore.getState();

                if (!navigator.onLine || !isEditing || get().saving) return;

                if (!user?.userId || user.userId !== identity.userId || !identity.name.trim()) {
                    return;
                }

                set((state) => {
                    const { selectedStatus, startTime, endTime } = state;
                    const isPartial = selectedStatus === STATUS.PARTIAL;
                    const isClear = selectedStatus === STATUS.CLEAR;

                    if (isPartial && (!startTime || !endTime || startTime >= endTime)) {
                        return state;
                    }

                    const entry = isClear ? null : {
                        userId: user.userId,
                        name: identity.name.trim(),
                        status: selectedStatus,
                        startTime: isPartial ? startTime : null,
                        endTime: isPartial ? endTime : null,
                    };

                    const changes = {};

                    for (const date of new Set(dates)) {
                        changes[date] = entry;
                    }

                    return stageEntries(state, changes, user.userId);
                });
            },

            /* -------------------- LEGACY IMPORT -------------------- */

            importLegacyEntries: (entries) => {
                const { userId, name } = useUserStore.getState();

                if (!userId || !name.trim() || get().saving || !navigator.onLine) {
                    return false;
                }

                if (!useCalendarStore.getState().isEditing) return false;

                set((state) => {
                    const changes = {};

                    for (const [date, entry] of Object.entries(entries)) {
                        if (!Object.hasOwn(state.drafts, date)) {
                            changes[date] = { ...entry, userId, name: name.trim() };
                        }
                    }

                    return stageEntries(state, changes, userId);
                });

                return true;
            },

            /* -------------------- CONFLICT RESOLUTION -------------------- */

            resolveConflict: (date, resolution) => {
                if (get().saving) return;
                if (!["remote", "local"].includes(resolution)) return;

                set((state) => {
                    const conflict = state.conflicts[date];

                    if (!conflict) return state;

                    const drafts = { ...state.drafts };
                    const baselines = { ...state.baselines };
                    const conflicts = { ...state.conflicts };

                    if (resolution === "remote") {
                        delete drafts[date];
                        delete baselines[date];
                    } else {
                        // Acknowledge the latest saved value before overwriting it.
                        baselines[date] = conflict.remote;
                    }

                    delete conflicts[date];

                    return { drafts, baselines, conflicts, error: null };
                });
            },

            /* -------------------- DISCARD CHANGES -------------------- */

            discardDrafts: () => {
                if (get().saving) return;

                set({
                    drafts: {},
                    baselines: {},
                    conflicts: {},
                    error: null,
                });
            },

            /* -------------------- SAVE CHANGES -------------------- */

            saveChanges: async () => {
                const { userId, saveName } = useUserStore.getState();

                if (!userId || get().saving || !useCalendarStore.getState().isEditing) {
                    return false;
                }

                if (!navigator.onLine) {
                    set({ error: "You are offline. Reconnect before saving." });
                    return false;
                }

                if (Object.keys(get().conflicts).length) return false;

                loadRequestId++;

                set({
                    saving: true,
                    loading: false,
                    refreshing: false,
                    error: null,
                });

                try {
                    const { drafts, baselines } = get();
                    const dates = Object.keys(drafts);

                    const confirmed = await fetchUserAvailability(userId, dates);

                    const comparisonBaselines = { ...baselines };

                    // For dates outside the loaded range, do not silently overwrite
                    // an existing remote entry without user confirmation.
                    for (const date of dates) {
                        if (!Object.hasOwn(comparisonBaselines, date)) {
                            comparisonBaselines[date] = null;
                        }
                    }

                    const conflicts = findConflicts(drafts, comparisonBaselines, confirmed);

                    if (Object.keys(conflicts).length) {
                        set({ conflicts });
                        return false;
                    }

                    const name = await saveName();

                    await saveAvailability(userId, drafts);

                    loadRequestId++;

                    set((state) => {
                        const entries = { ...state.entries };

                        for (const [date, day] of Object.entries(entries)) {
                            if (day[userId] && day[userId].name !== name) {
                                entries[date] = {
                                    ...day,
                                    [userId]: { ...day[userId], name },
                                };
                            }
                        }

                        for (const [date, draft] of Object.entries(drafts)) {
                            if (!isDateLoaded(date, state.loadedRange)) continue;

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
                            baselines: {},
                            conflicts: {},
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