// src/components/CalendarDay.jsx
import { memo, useMemo } from "react";
import { CheckCircle2 } from "lucide-react";

import AvailabilityEntry from "./AvailabilityEntry";

import useAvailabilityStore, { EMPTY_ENTRIES } from "../store/useAvailabilityStore";
import useUserStore from "../store/useUserStore";
import useCalendarStore from "../store/useCalendarStore";
import useSelectionStore from "../store/useSelectionStore";
import useParticipantStore from "../store/useParticipantStore";

import { isEveryoneAvailable } from "../utils/availabilityUtils";

function CalendarDay({ day, canApply }) {
  const confirmed = useAvailabilityStore((s) => s.entries[day.id] ?? EMPTY_ENTRIES);
  const draft = useAvailabilityStore((s) => s.drafts[day.id]);
  const conflict = useAvailabilityStore((s) => s.conflicts[day.id]);

  const dateLoaded = useAvailabilityStore((s) =>
    Boolean(s.loadedRange && day.id >= s.loadedRange.startDate && day.id <= s.loadedRange.endDate)
  );

  const userId = useUserStore((s) => s.userId);
  const name = useUserStore((s) => s.name);

  const isEditing = useCalendarStore((s) => s.isEditing);

  const highlighted = useSelectionStore((s) => s.highlightedDates.has(day.id));
  const previewed = useSelectionStore((s) => Boolean(s.preview && Object.hasOwn(s.preview.changes, day.id)));

  const participantIds = useParticipantStore((s) => s.participantIds);
  const participantsReady = useParticipantStore((s) => s.ready && !s.loading);

  const pending = draft !== undefined;

  /* -------------------- DISPLAY ENTRIES -------------------- */

  const entries = useMemo(() => {
    if (!userId) return confirmed;

    const existing = confirmed[userId];
    const renamed = isEditing && existing && name.trim() && existing.name !== name.trim();

    if (!pending && !renamed) return confirmed;

    const next = { ...confirmed };

    if (draft === null) {
      delete next[userId];
    } else if (draft) {
      next[userId] = { ...draft, name: name.trim() };
    } else if (renamed) {
      next[userId] = { ...existing, name: name.trim() };
    }

    return next;
  }, [confirmed, draft, userId, name, pending, isEditing]);

  /* -------------------- COMMON AVAILABILITY -------------------- */

  const everyoneAvailable = useMemo(() => {
    if (!participantsReady || !dateLoaded) return false;

    return isEveryoneAvailable(confirmed, participantIds);
  }, [confirmed, participantIds, participantsReady, dateLoaded]);

  const showEveryoneAvailable = everyoneAvailable &&
    !highlighted && !previewed && !conflict && !pending;

  /* -------------------- APPEARANCE -------------------- */

  const Element = canApply ? "button" : "div";

  const background = highlighted || previewed
    ? "bg-blue-100"
    : conflict
      ? "bg-orange-50"
      : pending
        ? "bg-blue-50"
        : everyoneAvailable
          ? "bg-green-100"
          : day.isCurrentMonth
            ? "bg-white"
            : "bg-gray-100";

  const selectionStyle = highlighted || previewed
    ? "ring-2 ring-inset ring-blue-400"
    : showEveryoneAvailable
      ? "ring-1 ring-inset ring-green-400"
      : "";

  const interaction = canApply
    ? `cursor-pointer focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-blue-600 ${showEveryoneAvailable ? "hover:bg-green-200" : "hover:bg-blue-100"}`
    : "cursor-default";

  /* -------------------- RENDER -------------------- */

  return (
    <Element
      type={canApply ? "button" : undefined}
      data-calendar-date={day.id}
      aria-current={day.isToday ? "date" : undefined}
      aria-label={`${day.id}, ${Object.keys(entries).length} availability entries${showEveryoneAvailable ? ", everyone available" : ""}${pending ? ", unsaved changes" : ""}${conflict ? ", conflicting changes" : ""}`}
      className={`flex min-h-24 min-w-0 flex-col p-1 text-left transition-colors sm:min-h-32 sm:p-2 lg:min-h-36 ${background} ${interaction} ${selectionStyle}`}
    >
      <span className="flex w-full items-center justify-between">
        <span className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-medium ${day.isToday ? "bg-blue-600 text-white" : showEveryoneAvailable ? "text-green-800" : day.isCurrentMonth ? "text-gray-900" : "text-gray-400"}`}>
          {day.day}
        </span>

        <span className="flex items-center gap-1">
          {showEveryoneAvailable && (
            <CheckCircle2
              size={17}
              className="shrink-0 text-green-600"
              aria-hidden="true"
            />
          )}

          {(pending || conflict) && (
            <span
              title={conflict ? "Conflicting changes" : "Unsaved changes"}
              className={`h-2 w-2 rounded-full ${conflict ? "bg-orange-500" : "bg-blue-500"}`}
            />
          )}
        </span>
      </span>

      <span className="mt-1 flex w-full flex-col gap-1">
        {Object.values(entries).map((entry) => (
          <AvailabilityEntry key={entry.userId} entry={entry} />
        ))}
      </span>
    </Element>
  );
}

export default memo(CalendarDay);