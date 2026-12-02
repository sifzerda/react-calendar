// src/utils/availabilityUtils.js
import { STATUS } from "../constants/availability";
export function isEveryoneAvailable(entries, participantIds) {
  if (!participantIds.length) return false;
  return participantIds.every(
    (userId) => entries[userId]?.status === STATUS.AVAILABLE
  );
}

export function validAvailabilityTimes(status, startTime, endTime) {
  return status !== STATUS.PARTIAL || Boolean(startTime && endTime && startTime < endTime);
}

export function entriesEqual(a, b) {
  if (a === b) return true;
  if (!a || !b) return !a && !b;

  return a.status === b.status &&
    (a.startTime ?? null) === (b.startTime ?? null) &&
    (a.endTime ?? null) === (b.endTime ?? null);
}

export function findEntryConflict(date, draft, baselines, current) {
  if (!Object.hasOwn(baselines, date)) return null;

  const baseline = baselines[date];
  const remote = current ?? null;

  return !entriesEqual(baseline, remote) && !entriesEqual(draft, remote)
    ? { original: baseline, remote, local: draft }
    : null;
}

export function findConflicts(drafts, baselines, confirmed) {
  const conflicts = {};

  for (const [date, draft] of Object.entries(drafts)) {
    const conflict = findEntryConflict(date, draft, baselines, confirmed[date]);
    if (conflict) conflicts[date] = conflict;
  }

  return conflicts;
}
