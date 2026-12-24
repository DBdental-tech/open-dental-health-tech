import { useSyncExternalStore } from 'react';

const PREFIX = 'dentalflow.';
const VERSION = 1;

export interface Store<T> {
  get(): T;
  set(update: (current: T) => T): void;
  /** Back to the initial demo value. */
  reset(): void;
  subscribe(listener: () => void): () => void;
}

/** True once a write has failed (storage full or blocked by the browser). */
let writeFailed = false;
const failureListeners = new Set<() => void>();

function reportWriteFailure() {
  writeFailed = true;
  failureListeners.forEach((listener) => listener());
}

/**
 * A persisted value. This is the only module that touches localStorage, so
 * moving to an API means reimplementing `Store`, not the screens.
 */
export function createStore<T>(
  name: string,
  seed: () => T,
  isValid: (value: unknown) => value is T,
): Store<T> {
  const key = PREFIX + name;
  const listeners = new Set<() => void>();

  function read(): T {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(key);
    } catch {
      reportWriteFailure();
    }
    if (raw !== null) {
      try {
        const saved = JSON.parse(raw) as { version?: unknown; data?: unknown };
        if (saved.version === VERSION && isValid(saved.data)) return saved.data;
      } catch {
        // Falls through: unreadable data is set aside below.
      }
      try {
        localStorage.setItem(`${key}.unreadable`, raw);
      } catch {
        reportWriteFailure();
      }
    }
    const initial = seed();
    write(initial);
    return initial;
  }

  function write(value: T) {
    try {
      localStorage.setItem(key, JSON.stringify({ version: VERSION, data: value }));
    } catch {
      reportWriteFailure();
    }
  }

  let current = read();
  const notify = () => listeners.forEach((listener) => listener());

  // Keep other open tabs in step.
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (event) => {
      if (event.key === key && event.newValue !== null) {
        current = read();
        notify();
      }
    });
  }

  return {
    get: () => current,
    set(update) {
      current = update(current);
      write(current);
      notify();
    },
    reset() {
      try {
        localStorage.removeItem(`${key}.unreadable`);
      } catch {
        reportWriteFailure();
      }
      current = seed();
      write(current);
      notify();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export function useStore<T>(store: Store<T>): T {
  return useSyncExternalStore(store.subscribe, store.get);
}

export function useStorageFailed(): boolean {
  return useSyncExternalStore(
    (listener) => {
      failureListeners.add(listener);
      return () => failureListeners.delete(listener);
    },
    () => writeFailed,
  );
}
