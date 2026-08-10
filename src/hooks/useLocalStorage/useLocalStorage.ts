import { useCallback, useState } from 'react';

/** Reads and parses a key, falling back to `initialValue` on any failure. */
const readStoredValue = <T>(key: string, initialValue: T): T => {
  // localStorage throws in private-mode Safari and is absent during SSR.
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? initialValue : (JSON.parse(raw) as T);
  } catch {
    // Corrupt JSON or unavailable storage — the initial value is always safe.
    return initialValue;
  }
};

/**
 * Syncs a piece of React state with `localStorage`.
 *
 * Mirrors the `useState` tuple, including functional updates. Reads and writes
 * are both guarded, so an unavailable or throwing storage degrades to plain
 * in-memory state rather than crashing the component.
 *
 * @param key - The `localStorage` key to read and write.
 * @param initialValue - Value used when the key is absent or unreadable.
 * @returns A `[value, setValue]` tuple.
 */
export const useLocalStorage = <T>(
  key: string,
  initialValue: T,
): [T, (value: T | ((previous: T) => T)) => void] => {
  // Lazy initializer — storage is touched once on mount, not on every render.
  const [storedValue, setStoredValue] = useState<T>(() => readStoredValue(key, initialValue));

  const setValue = useCallback(
    (value: T | ((previous: T) => T)) => {
      setStoredValue((previous) => {
        const nextValue = value instanceof Function ? value(previous) : value;

        // State updates even if persistence fails — the UI stays responsive.
        try {
          window.localStorage.setItem(key, JSON.stringify(nextValue));
        } catch {
          // Quota exceeded or storage disabled; nothing actionable at this layer.
        }

        return nextValue;
      });
    },
    [key],
  );

  return [storedValue, setValue];
};
