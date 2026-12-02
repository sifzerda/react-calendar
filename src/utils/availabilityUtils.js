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

export function findConflicts(drafts, baselines, confirmed) {
  const conflicts = {};

  for (const [date, draft] of Object.entries(drafts)) {
    if (!Object.hasOwn(baselines, date)) continue;

    const baseline = baselines[date];
    const current = confirmed[date] ?? null;

    if (!entriesEqual(baseline, current) && !entriesEqual(draft, current)) {
      conflicts[date] = {
        original: baseline,
        remote: current,
        local: draft,
      };
    }
  }

  return conflicts;
}
