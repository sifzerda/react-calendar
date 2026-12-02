// src/utils/calendarUtils.js

import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isToday,
} from "date-fns";

export const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export function getCalendarDays(month) {
  const start = startOfWeek(startOfMonth(month), { weekStartsOn: 1 });
  const end = endOfWeek(endOfMonth(month), { weekStartsOn: 1 });

  return eachDayOfInterval({ start, end }).map((date) => ({
    date,
    id: format(date, "yyyy-MM-dd"),
    day: date.getDate(),
    isCurrentMonth: isSameMonth(date, month),
    isToday: isToday(date),
  }));
}