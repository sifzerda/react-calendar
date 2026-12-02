import test from 'node:test';
import assert from 'node:assert/strict';
import { debounce } from '../src/utils/debounce.js';

test('debounce uses the last arguments and supports cancellation', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const calls = [];
  const fn = debounce((value) => calls.push(value), 100, 300);
  fn(1);
  t.mock.timers.tick(50);
  fn(2);
  t.mock.timers.tick(99);
  assert.deepEqual(calls, []);
  t.mock.timers.tick(1);
  assert.deepEqual(calls, [2]);
  fn(3);
  fn.cancel();
  t.mock.timers.tick(500);
  assert.deepEqual(calls, [2]);
});
