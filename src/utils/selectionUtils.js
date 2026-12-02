// src/utils/selectionUtils.js
import { eachDayOfInterval, differenceInCalendarDays, format, parseISO, isValid } from "date-fns";

import { validAvailabilityTimes } from "./availabilityUtils";

export function canEditDates({ online, isEditing, userId, name, saving, loading, previewLoading, loadedRange, range, status, startTime, endTime }) {
  return Boolean(online && isEditing && userId && name.trim() && !saving && !loading && !previewLoading &&
    loadedRange?.startDate === range.startDate && loadedRange?.endDate === range.endDate &&
    validAvailabilityTimes(status, startTime, endTime));
}

export const MAX_SELECTION_DAYS = 366;

export const OVERWRITE = Object.freeze({
  REPLACE: "replace",
  EMPTY_ONLY: "empty",
});

export function getDateRange(startDate, endDate) {
  const first = parseISO(startDate);
  const last = parseISO(endDate);

  if (!isValid(first) || !isValid(last)) return [];

  const start = first <= last ? first : last;
  const end = first <= last ? last : first;
  const count = differenceInCalendarDays(end, start) + 1;

  if (count > MAX_SELECTION_DAYS) return [];

  return eachDayOfInterval({ start, end }).map((date) => format(date, "yyyy-MM-dd"));
}

export function normaliseDates(dates) {
  return [...new Set(dates)].filter((date) => {
    if (typeof date !== "string") return false;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;

    const parsed = parseISO(date);

    return isValid(parsed) && format(parsed, "yyyy-MM-dd") === date;
  }).sort();
}

export function getEffectiveEntry(date, drafts, confirmed) {
  return Object.hasOwn(drafts, date)
    ? drafts[date]
    : confirmed[date] ?? null;
}