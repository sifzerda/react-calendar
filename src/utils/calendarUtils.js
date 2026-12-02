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

function calendarBounds(month) {
  return { start: startOfWeek(startOfMonth(month), { weekStartsOn: 1 }), end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }) };
}

export function getCalendarRange(month) {
  const { start, end } = calendarBounds(month);
  return { startDate: format(start, "yyyy-MM-dd"), endDate: format(end, "yyyy-MM-dd") };
}

export function getCalendarDays(month) {
  const { start, end } = calendarBounds(month);

  return eachDayOfInterval({ start, end }).map((date) => ({
    date,
    id: format(date, "yyyy-MM-dd"),
    day: date.getDate(),
    isCurrentMonth: isSameMonth(date, month),
    isToday: isToday(date),
  }));
}