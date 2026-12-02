import test from 'node:test';
import assert from 'node:assert/strict';
import { entriesEqual, findConflicts, isEveryoneAvailable, validAvailabilityTimes } from '../src/utils/availabilityUtils.js';
import { createHistoryAction, restoreHistoryAction, appendHistory, MAX_HISTORY } from '../src/utils/historyUtils.js';
import { getDateRange, normaliseDates, getEffectiveEntry, canEditDates } from '../src/utils/selectionUtils.js';
import { getCalendarDays, getCalendarRange } from '../src/utils/calendarUtils.js';

const available = { status: 'available', startTime: null, endTime: null };
const unavailable = { status: 'unavailable' };
const partial = { status: 'partial', startTime: '09:00', endTime: '17:00' };
const date = '2026-12-03';

test('entry equality matches original signatures for valid data', () => {
  const entries = [null, undefined, available, unavailable, partial, { status: 'available' }, { ...partial, endTime: '18:00' }, { status: 'maybe' }];
  const signature = (entry) => entry ? JSON.stringify([entry.status, entry.startTime ?? null, entry.endTime ?? null]) : null;
  for (const a of entries) for (const b of entries) assert.equal(entriesEqual(a, b), signature(a) === signature(b));
});

test('everyone available requires every registered participant', () => {
  assert.equal(isEveryoneAvailable({}, []), false);
  assert.equal(isEveryoneAvailable({ a: available }, ['a', 'b']), false);
  for (const b of [unavailable, partial, { status: 'maybe' }]) assert.equal(isEveryoneAvailable({ a: available, b }, ['a', 'b']), false);
  assert.equal(isEveryoneAvailable({ a: available, b: available }, ['a', 'b']), true);
});

test('partial availability requires an increasing time range', () => {
  assert.equal(validAvailabilityTimes('available', '', ''), true);
  assert.equal(validAvailabilityTimes('partial', '09:00', '17:00'), true);
  for (const [a,b] of [['','17:00'], ['17:00','09:00'], ['09:00','09:00']]) assert.equal(validAvailabilityTimes('partial', a, b), false);
});

test('conflicts distinguish remote changes, matching drafts and unknown baselines', () => {
  assert.deepEqual(findConflicts({ [date]: partial }, { [date]: available }, { [date]: unavailable }), { [date]: { original: available, remote: unavailable, local: partial } });
  assert.deepEqual(findConflicts({ [date]: partial }, { [date]: available }, { [date]: partial }), {});
  assert.deepEqual(findConflicts({ [date]: partial }, { [date]: available }, { [date]: available }), {});
  assert.deepEqual(findConflicts({ [date]: partial }, {}, { [date]: available }), {});
  assert.deepEqual(findConflicts({ [date]: null }, { [date]: available }, {}), {});
});

test('undo and redo preserve missing drafts versus explicit deletions', () => {
  const other = '2026-12-04';
  const before = { drafts: {}, baselines: {} };
  const after = { drafts: { [date]: null, [other]: partial }, baselines: { [date]: available, [other]: null } };
  const action = createHistoryAction(before, after, [date, other, date]);
  assert.equal(Object.keys(action).length, 2);
  assert.deepEqual(restoreHistoryAction(after, action, 'undo'), before);
  assert.deepEqual(restoreHistoryAction(before, action, 'redo'), after);
  assert.equal(createHistoryAction(before, before, [date]), null);
});

test('history is bounded and does not mutate previous arrays', () => {
  const initial = Array.from({ length: MAX_HISTORY }, (_, i) => i);
  const next = appendHistory(initial, MAX_HISTORY);
  assert.equal(next.length, MAX_HISTORY);
  assert.equal(next[0], 1);
  assert.equal(initial[0], 0);
});

test('ranges are inclusive, reversible and bounded', () => {
  const expected = ['2024-02-28', '2024-02-29', '2024-03-01'];
  assert.deepEqual(getDateRange(expected[0], expected[2]), expected);
  assert.deepEqual(getDateRange(expected[2], expected[0]), expected);
  assert.deepEqual(getDateRange('invalid', date), []);
  assert.equal(getDateRange('2024-01-01', '2024-12-31').length, 366);
  assert.deepEqual(getDateRange('2024-01-01', '2025-01-01'), []);
});

test('date normalisation and effective entries preserve explicit clears', () => {
  assert.deepEqual(normaliseDates([date, date, '2026-12-01', '2026-02-30', null, 'bad']), ['2026-12-01', date]);
  assert.equal(getEffectiveEntry(date, { [date]: null }, { [date]: available }), null);
  assert.equal(getEffectiveEntry(date, {}, { [date]: available }), available);
});

test('calendar bounds match rendered days across 120 months', () => {
  for (let i = 0; i < 120; i++) {
    const month = new Date(2020, i, 1);
    const days = getCalendarDays(month);
    const range = getCalendarRange(month);
    assert.equal(range.startDate, days[0].id);
    assert.equal(range.endDate, days.at(-1).id);
    assert.equal(days[0].date.getDay(), 1);
    assert.equal(days.at(-1).date.getDay(), 0);
    assert.equal(days.length % 7, 0);
  }
});

test('editing eligibility blocks offline, loading and invalid partial selections', () => {
  const range = { startDate: '2026-11-30', endDate: '2027-01-03' };
  const state = { online: true, isEditing: true, userId: 'a', name: 'A', saving: false, loading: false, previewLoading: false, loadedRange: range, range, status: 'available' };
  assert.equal(canEditDates(state), true);
  for (const patch of [{ online: false }, { isEditing: false }, { userId: null }, { name: ' ' }, { saving: true }, { loading: true }, { previewLoading: true }, { loadedRange: null }, { status: 'partial' }]) assert.equal(canEditDates({ ...state, ...patch }), false);
});
