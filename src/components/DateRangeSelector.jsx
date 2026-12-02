// src/components/DateRangeSelector.jsx

import { useState } from "react";
import { CalendarRange, ChevronDown } from "lucide-react";
import { eachDayOfInterval, format, parseISO, isValid, differenceInCalendarDays } from "date-fns";
import useUserStore from "../store/useUserStore";
import useAvailabilityStore from "../store/useAvailabilityStore";
import { STATUS } from "../constants/availability";
import useOnlineStatus from "../hooks/useOnlineStatus";

const MAX_RANGE_DAYS = 366;

export default function DateRangeSelector() {
    const [expanded, setExpanded] = useState(false);
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const name = useUserStore((s) => s.name);
    const userId = useUserStore((s) => s.userId);

    const status = useAvailabilityStore((s) => s.selectedStatus);
    const startTime = useAvailabilityStore((s) => s.startTime);
    const endTime = useAvailabilityStore((s) => s.endTime);
    const applyAvailability = useAvailabilityStore((s) => s.applyAvailability);
    const online = useOnlineStatus();
    const saving = useAvailabilityStore((s) => s.saving);
    const loading = useAvailabilityStore((s) => s.loading);

    const start = parseISO(startDate);
    const end = parseISO(endDate);

    const validDates = isValid(start) && isValid(end) && start <= end;
    const totalDays = validDates ? differenceInCalendarDays(end, start) + 1 : 0;

    const validTimes = status !== STATUS.PARTIAL || (startTime && endTime && startTime < endTime);

    const canApply = Boolean(
        online && isEditing && userId && name.trim() &&
        !saving && !loading &&
        validDates && validTimes &&
        totalDays <= MAX_RANGE_DAYS
    );
    
    function applyRange() {
        if (!canApply) return;

        const dates = eachDayOfInterval({ start, end })
            .map((date) => format(date, "yyyy-MM-dd"));

        applyAvailability(dates, { userId, name });
    }

    const inputClass = "rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm";

    return (
        <div className="overflow-hidden rounded-lg border border-gray-200">
            <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setExpanded((value) => !value)}
                className="flex w-full items-center gap-2 bg-gray-50 p-3 text-left text-sm font-medium hover:bg-gray-100"
            >
                <CalendarRange size={18} />

                Select date range

                <ChevronDown
                    size={16}
                    className={`ml-auto transition-transform ${expanded ? "rotate-180" : ""}`}
                />
            </button>

            {expanded && (
                <div className="flex flex-col gap-3 p-3">
                    <div className="flex flex-wrap items-end gap-3">
                        <label className="flex flex-col gap-1 text-sm">
                            Start date

                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => {
                                    const value = e.target.value;

                                    setStartDate(value);

                                    if (endDate && endDate < value) {
                                        setEndDate(value);
                                    }
                                }}
                                className={inputClass}
                            />
                        </label>

                        <label className="flex flex-col gap-1 text-sm">
                            End date

                            <input
                                type="date"
                                value={endDate}
                                min={startDate || undefined}
                                onChange={(e) => setEndDate(e.target.value)}
                                className={inputClass}
                            />
                        </label>

                        <button
                            type="button"
                            disabled={!canApply}
                            onClick={applyRange}
                            className="rounded-lg bg-gray-900 px-4 py-2 text-sm text-white hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Apply {totalDays > 0 ? `(${totalDays} days)` : ""}
                        </button>
                    </div>

                    {totalDays > MAX_RANGE_DAYS && (
                        <p role="alert" className="text-sm text-red-600">
                            Select a maximum of {MAX_RANGE_DAYS} days at a time.
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}