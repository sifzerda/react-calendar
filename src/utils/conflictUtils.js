// src/utils/conflictUtils.js
export function entrySignature(entry) {
  if (!entry) return null;

  return JSON.stringify([
    entry.status,
    entry.startTime ?? null,
    entry.endTime ?? null,
  ]);
}

export function findConflicts(drafts, baselines, confirmed) {
  const conflicts = {};

  for (const [date, draft] of Object.entries(drafts)) {
    if (!Object.hasOwn(baselines, date)) continue;

    const baseline = baselines[date];
    const current = confirmed[date] ?? null;

    const original = entrySignature(baseline);
    const remote = entrySignature(current);
    const local = entrySignature(draft);

    if (original !== remote && local !== remote) {
      conflicts[date] = {
        original: baseline,
        remote: current,
        local: draft,
      };
    }
  }

  return conflicts;
}