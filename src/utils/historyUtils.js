// src/utils/historyUtils.js
import { entrySignature } from "./conflictUtils";

export const MAX_HISTORY = 50;

function readValue(source, date) {
  return {
    exists: Object.hasOwn(source, date),
    value: source[date],
  };
}

function equalValues(a, b) {
  return a.exists === b.exists &&
    entrySignature(a.value) === entrySignature(b.value);
}

export function createHistoryAction(before, after, dates) {
  const changes = {};

  for (const date of new Set(dates)) {
    const previous = {
      draft: readValue(before.drafts, date),
      baseline: readValue(before.baselines, date),
    };

    const next = {
      draft: readValue(after.drafts, date),
      baseline: readValue(after.baselines, date),
    };

    if (
      equalValues(previous.draft, next.draft) &&
      equalValues(previous.baseline, next.baseline)
    ) continue;

    changes[date] = { previous, next };
  }

  return Object.keys(changes).length ? changes : null;
}

function restoreValue(target, date, snapshot) {
  if (snapshot.exists) {
    target[date] = snapshot.value;
  } else {
    delete target[date];
  }
}

export function restoreHistoryAction(state, action, direction) {
  const drafts = { ...state.drafts };
  const baselines = { ...state.baselines };

  for (const [date, change] of Object.entries(action)) {
    const snapshot = direction === "undo" ? change.previous : change.next;

    restoreValue(drafts, date, snapshot.draft);
    restoreValue(baselines, date, snapshot.baseline);
  }

  return { drafts, baselines };
}

export function appendHistory(history, action) {
  return [...history, action].slice(-MAX_HISTORY);
}