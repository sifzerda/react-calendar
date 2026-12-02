// src/hooks/useRealtimeAvailability.js
import { useEffect } from "react";
import { subscribeToCalendar } from "../services/realtimeService";
import { debounce } from "../utils/debounce";
import useAvailabilityStore from "../store/useAvailabilityStore";
import useConnectionStore, { CONNECTION } from "../store/useConnectionStore";

const REFRESH_DELAY = 300;
const MAX_REFRESH_WAIT = 1500;
const FOCUS_THROTTLE = 5000;
const MAX_RECONNECT_DELAY = 30000;

export default function useRealtimeAvailability(dates, online) {
    useEffect(() => {
        const { setStatus } = useConnectionStore.getState();

        if (!online) {
            setStatus(CONNECTION.OFFLINE);
            return;
        }

        if (!dates.length) return;

        const startDate = dates[0];
        const endDate = dates[dates.length - 1];

        let active = true;
        let unsubscribe = null;
        let reconnectTimeout = null;
        let reconnectAttempts = 0;
        let lastFocusRefresh = 0;
        let generation = 0;

        /* -------------------- REFRESH -------------------- */

        function refresh() {
            if (!active || !navigator.onLine) return;

            const store = useAvailabilityStore.getState();

            if (store.saving) return;

            void store.loadEntries(startDate, endDate, { background: true });
        }

        const scheduleRefresh = debounce(refresh, REFRESH_DELAY, MAX_REFRESH_WAIT);

        /* -------------------- RECONNECT -------------------- */

        function scheduleReconnect() {
            if (!active || reconnectTimeout || !navigator.onLine) return;

            const delay = Math.min(1000 * 2 ** reconnectAttempts, MAX_RECONNECT_DELAY);

            reconnectAttempts++;

            reconnectTimeout = setTimeout(() => {
                reconnectTimeout = null;
                connect();
            }, delay);
        }

        /* -------------------- SUBSCRIPTION -------------------- */

        function connect() {
            if (!active || !navigator.onLine) return;

            const currentGeneration = ++generation;

            unsubscribe?.();
            unsubscribe = null;

            setStatus(
                reconnectAttempts ? CONNECTION.RECONNECTING : CONNECTION.CONNECTING
            );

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

        /* -------------------- WINDOW FOCUS -------------------- */

        function handleFocus() {
            if (document.visibilityState === "hidden" || !navigator.onLine) return;

            const now = Date.now();

            if (now - lastFocusRefresh < FOCUS_THROTTLE) return;

            lastFocusRefresh = now;

            scheduleRefresh();
        }

        /* -------------------- SAVE COMPLETION -------------------- */

        const unsubscribeStore = useAvailabilityStore.subscribe((state, previous) => {
            if (active && previous.saving && !state.saving) {
                scheduleRefresh();
            }
        });

        /* -------------------- INITIALISE -------------------- */

        refresh();
        connect();

        window.addEventListener("focus", handleFocus);
        document.addEventListener("visibilitychange", handleFocus);

        /* -------------------- CLEANUP -------------------- */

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
    }, [dates, online]);
}