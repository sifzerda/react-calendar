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
  const conflict = useAvailabilityStore((s) => Boolean(s.conflicts[day.id]));

  const dateLoaded = useAvailabilityStore((s) => Boolean(
    s.loadedRange &&
    day.id >= s.loadedRange.startDate &&
    day.id <= s.loadedRange.endDate
  ));

  const userId = useUserStore((s) => s.userId);
  const isEditing = useCalendarStore((s) => s.isEditing);
  const name = useUserStore((s) => userId && (draft !== undefined || (isEditing && confirmed[userId])) ? s.name.trim() : "");

  const selected = useSelectionStore((s) => s.highlightedDates.has(day.id) || Boolean(s.preview && Object.hasOwn(s.preview.changes, day.id)));

  const participantIds = useParticipantStore((s) => s.participantIds);
  const participantsReady = useParticipantStore((s) => s.ready && !s.loading);

  const pending = draft !== undefined;

  /* -------------------- DISPLAY ENTRIES -------------------- */

  const entries = useMemo(() => {
    if (!userId) return confirmed;

    const existing = confirmed[userId];
    const renamed = isEditing && existing && name && existing.name !== name;

    if (draft === undefined && !renamed) return confirmed;

    const next = { ...confirmed };

    if (draft === null) {
      delete next[userId];
    } else if (draft) {
      next[userId] = { ...draft, name };
    } else if (renamed) {
      next[userId] = { ...existing, name };
    }

    return next;
  }, [confirmed, draft, userId, name, isEditing]);

  /* -------------------- COMMON AVAILABILITY -------------------- */

  const everyoneAvailable = useMemo(() => {
    return participantsReady && dateLoaded &&
      isEveryoneAvailable(confirmed, participantIds);
  }, [confirmed, participantIds, participantsReady, dateLoaded]);

  const showEveryoneAvailable = everyoneAvailable && !selected && !conflict && !pending;
  const displayEntries = useMemo(() => Object.values(entries), [entries]);

  /* -------------------- APPEARANCE -------------------- */

  const Element = canApply ? "button" : "div";

  let background = day.isCurrentMonth ? "bg-app-surface" : "bg-app-surface-alt";
  let ring = "";

  if (selected) {
    background = "bg-selection";
    ring = "ring-2 ring-inset ring-accent";
  } else if (conflict) {
    background = "bg-warning-soft";
    ring = "ring-1 ring-inset ring-warning-border";
  } else if (pending) {
    background = "bg-accent-soft";
  } else if (showEveryoneAvailable) {
    background = "bg-success-soft";
    ring = "ring-1 ring-inset ring-success-border";
  }

  const interaction = canApply ? "cursor-pointer" : "cursor-default";

  const dayColor = day.isToday
    ? "bg-accent text-white"
    : showEveryoneAvailable
      ? "text-success"
      : day.isCurrentMonth
        ? "text-app-text"
        : "text-app-muted";

  /* -------------------- RENDER -------------------- */

  return (
    <Element
      type={canApply ? "button" : undefined}
      data-calendar-date={day.id}
      aria-current={day.isToday ? "date" : undefined}
      aria-label={`${day.id}, ${displayEntries.length} availability entries${showEveryoneAvailable ? ", everyone available" : ""}${pending ? ", unsaved changes" : ""}${conflict ? ", conflicting changes" : ""}`}
      className={`calendar-day ${background} ${interaction} ${ring}`}
    >
      <span className="flex w-full min-w-0 items-center justify-between gap-0.5">
        <span className={`flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full text-xs font-medium sm:h-7 sm:min-w-7 sm:text-sm ${dayColor}`}>
          {day.day}
        </span>

        {showEveryoneAvailable && (
          <CheckCircle2 size={15} className="h-3 w-3 shrink-0 text-success sm:h-4 sm:w-4" />
        )}

        {(pending || conflict) && (
          <span title={conflict ? "Conflicting changes" : "Unsaved changes"} className={`h-1.5 w-1.5 shrink-0 rounded-full sm:h-2 sm:w-2 ${conflict ? "bg-warning" : "bg-accent"}`} />
        )}
      </span>

      <span className="calendar-day-entries">
        {displayEntries.map((entry) => (
          <AvailabilityEntry key={entry.userId} entry={entry} />
        ))}
      </span>
    </Element>
  );
}

export default memo(CalendarDay);