
// src/utils/debounce.js

export function debounce(callback, delay = 300, maxWait = 1500) {
  let timeout = null;
  let startedAt = null;

  function cancel() {
    clearTimeout(timeout);
    timeout = null;
    startedAt = null;
  }

  function debounced(...args) {
    startedAt ??= Date.now();

    clearTimeout(timeout);

    const elapsed = Date.now() - startedAt;
    const remaining = Math.max(0, maxWait - elapsed);

    timeout = setTimeout(() => {
      cancel();
      callback(...args);
    }, Math.min(delay, remaining));
  }

  debounced.cancel = cancel;

  return debounced;
}