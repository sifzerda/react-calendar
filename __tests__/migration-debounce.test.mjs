import test from 'node:test';
import assert from 'node:assert/strict';
import { debounce } from '../src/utils/debounce.js';
import { getLegacyPreferences, getLegacyEntries, clearLegacyData } from '../src/utils/migrationUtils.js';
const a = '2026-12-03', b = '2026-12-04';
const available = Object.freeze({ status: 'available' });
const partial = Object.freeze({ status: 'partial', startTime: '09:00', endTime: '17:00' });

test('debounce honours maxWait under continuous calls and resets after firing', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 0 });
  const calls = [];
  const fn = debounce((value) => calls.push(value), 100, 250);
  fn(0);
  for (let i = 1; i <= 3; i++) { t.mock.timers.tick(60); fn(i); }
  t.mock.timers.tick(69);
  assert.deepEqual(calls, []);
  t.mock.timers.tick(1);
  assert.deepEqual(calls, [3]);
  fn(4);
  t.mock.timers.tick(100);
  assert.deepEqual(calls, [3, 4]);
});

test('legacy migration extracts only the current user and leaves unrelated storage intact', (t) => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const values = new Map([
    ['availability-user', JSON.stringify({ state: { userId: 'me', name: 'Test' } })],
    ['availability-data', JSON.stringify({ state: { selectedStatus: 'partial', entries: { [a]: { me: partial, other: available }, [b]: { other: available } } } })],
    ['unrelated', 'keep'],
  ]);
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (key) => values.get(key) ?? null, removeItem: (key) => values.delete(key) } });
  t.after(() => { if (previous) Object.defineProperty(globalThis, 'localStorage', previous); else delete globalThis.localStorage; });
  assert.deepEqual(getLegacyEntries(), { [a]: partial });
  assert.deepEqual(getLegacyPreferences(), { name: 'Test', selectedStatus: 'partial', startTime: '09:00', endTime: '17:00' });
  values.set('availability-data', 'invalid json');
  assert.deepEqual(getLegacyEntries(), {});
  clearLegacyData();
  assert.deepEqual(getLegacyPreferences(), { name: '', selectedStatus: 'available', startTime: '09:00', endTime: '17:00' });
  assert.deepEqual([...values], [['unrelated', 'keep']]);
});
