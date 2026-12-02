// src/hooks/useRealtimeAvailability.js
import { useEffect } from "react";
import { subscribeToCalendar } from "../services/realtimeService";
import { debounce } from "../utils/debounce";
import useAvailabilityStore from "../store/useAvailabilityStore";
import useConnectionStore, { CONNECTION } from "../store/useConnectionStore";
import { eachDayOfInterval, format, parseISO } from "date-fns";

const REFRESH_DELAY = 300;
const MAX_REFRESH_WAIT = 1500;
const FOCUS_THROTTLE = 5000;
const MAX_RECONNECT_DELAY = 30000;

export default function useRealtimeAvailability(startDate, endDate, online) {
    useEffect(() => {
        const { setStatus } = useConnectionStore.getState();
        if (!online) {
            setStatus(CONNECTION.OFFLINE);
            return;
        }
        if (!startDate || !endDate) return;

        const dates = eachDayOfInterval({
            start: parseISO(startDate),
            end: parseISO(endDate),
        }).map((date) => format(date, "yyyy-MM-dd"));

        let active = true;
        let unsubscribe = null;
        let reconnectTimeout = null;
        let reconnectAttempts = 0;
        let lastFocusRefresh = 0;
        let generation = 0;
        let refreshing = false;
        let refreshQueued = false;

        async function refresh() {
            if (!active || !navigator.onLine) return;
            if (refreshing) {
                refreshQueued = true;
                return;
            }

            if (useAvailabilityStore.getState().saving) return;

            refreshing = true;
            try {
                do {
                    refreshQueued = false;
                    const store = useAvailabilityStore.getState();
                    if (!active || !navigator.onLine || store.saving) break;
                    await store.loadEntries(startDate, endDate, { background: true });
                } while (refreshQueued);
            } finally {
                refreshing = false;
            }
        }
        const scheduleRefresh = debounce(refresh, REFRESH_DELAY, MAX_REFRESH_WAIT);

        function scheduleReconnect() {
            if (!active || reconnectTimeout || !navigator.onLine) return;
            const delay = Math.min(1000 * 2 ** reconnectAttempts, MAX_RECONNECT_DELAY);

            reconnectAttempts++;

            reconnectTimeout = setTimeout(() => {
                reconnectTimeout = null;
                connect();
            }, delay);
        }

        function connect() {
            if (!active || !navigator.onLine) return;
            const currentGeneration = ++generation;

            unsubscribe?.();
            unsubscribe = null;

            setStatus(reconnectAttempts ? CONNECTION.RECONNECTING : CONNECTION.CONNECTING);

            unsubscribe = subscribeToCalendar({
                dates,

                onChange: () => {
                    if (!active || currentGeneration !== generation) return;

                    scheduleRefresh();
                },

                onStatus: (status, error) => {
                    if (!active || currentGeneration !== generation) return;
                    if (status === "SUBSCRIBED") {
                        reconnectAttempts = 0;

                        clearTimeout(reconnectTimeout);
                        reconnectTimeout = null;

                        setStatus(CONNECTION.LIVE);

                        // Catch changes that occurred before the subscription connected.
                        scheduleRefresh();

                        return;
                    }
                    if (["CHANNEL_ERROR", "TIMED_OUT", "CLOSED"].includes(status)) {
                        setStatus(CONNECTION.RECONNECTING, error?.message ?? null);

                        scheduleReconnect();
                    }
                },
            });
        }

        function handleFocus() {
            if (document.visibilityState === "hidden" || !navigator.onLine) return;
            const now = Date.now();
            if (now - lastFocusRefresh < FOCUS_THROTTLE) return;

            lastFocusRefresh = now;

            scheduleRefresh();
        }
        const unsubscribeStore = useAvailabilityStore.subscribe((state, previous) => {
            if (active && previous.saving && !state.saving) {
                scheduleRefresh();
            }
        });

        refresh();
        connect();

        window.addEventListener("focus", handleFocus);
        document.addEventListener("visibilitychange", handleFocus);
        return () => {
            active = false;
            generation++;

            scheduleRefresh.cancel();
            clearTimeout(reconnectTimeout);

            unsubscribe?.();
            unsubscribeStore();

            window.removeEventListener("focus", handleFocus);
            document.removeEventListener("visibilitychange", handleFocus);
        };
    }, [startDate, endDate, online]);
}