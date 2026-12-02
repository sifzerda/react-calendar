import test from 'node:test';
import assert from 'node:assert/strict';
import { preferenceStorage } from '../src/utils/preferenceStorage.js';

function withStorage(run) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const values = new Map();
  let writes = 0;
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => { writes++; values.set(key, value); },
    removeItem: (key) => values.delete(key),
  } });
  try { run(() => writes); } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else delete globalThis.localStorage;
  }
}

test('unchanged preferences do not trigger repeated storage writes', () => withStorage((writes) => {
  const storage = preferenceStorage();
  const value = { state: { selectedStatus: 'available', startTime: '09:00' }, version: 1 };
  storage.setItem('test', value);
  for (let i = 0; i < 1000; i++) storage.setItem('test', { ...value, state: { ...value.state } });
  assert.equal(writes(), 1);
  storage.setItem('test', { ...value, state: { ...value.state, startTime: '10:00' } });
  assert.equal(writes(), 2);
  assert.equal(storage.getItem('test').state.startTime, '10:00');
  storage.removeItem('test');
  assert.equal(storage.getItem('test'), null);
  storage.setItem('test', value);
  assert.equal(writes(), 3);
}));
