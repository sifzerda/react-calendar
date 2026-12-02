import test from 'node:test';
import assert from 'node:assert/strict';
import { findEntryConflict, findConflicts } from '../src/utils/availabilityUtils.js';
import { createHistoryAction, restoreHistoryAction } from '../src/utils/historyUtils.js';
const a = '2026-12-03', b = '2026-12-04';
const available = Object.freeze({ status: 'available' });
const unavailable = Object.freeze({ status: 'unavailable' });
const partial = Object.freeze({ status: 'partial', startTime: '09:00', endTime: '17:00' });

test('single-entry conflicts distinguish remote deletion and local deletion', () => {
  assert.deepEqual(findEntryConflict(a, partial, { [a]: available }, undefined), { original: available, remote: null, local: partial });
  assert.deepEqual(findEntryConflict(a, null, { [a]: available }, unavailable), { original: available, remote: unavailable, local: null });
  assert.equal(findEntryConflict(a, null, { [a]: available }, undefined), null);
  assert.equal(findEntryConflict(a, partial, {}, unavailable), null);
});

test('bulk conflicts preserve explicit null baselines and ignore untouched dates', () => {
  const drafts = Object.freeze({ [a]: partial, [b]: null });
  const baselines = Object.freeze({ [a]: null, [b]: available });
  const confirmed = Object.freeze({ [a]: unavailable, [b]: available, '2026-12-05': available });
  assert.deepEqual(findConflicts(drafts, baselines, confirmed), { [a]: { original: null, remote: unavailable, local: partial } });
});

test('history restores changed dates without disturbing unrelated drafts', () => {
  const before = { drafts: { [a]: available }, baselines: { [a]: null } };
  const after = { drafts: { [a]: null }, baselines: { [a]: unavailable } };
  const action = createHistoryAction(before, after, [a]);
  const current = { drafts: Object.freeze({ ...after.drafts, [b]: partial }), baselines: Object.freeze({ ...after.baselines, [b]: null }) };
  const undone = restoreHistoryAction(current, action, 'undo');
  assert.deepEqual(undone, { drafts: { [a]: available, [b]: partial }, baselines: { [a]: null, [b]: null } });
  assert.deepEqual(restoreHistoryAction(undone, action, 'redo'), current);
});
