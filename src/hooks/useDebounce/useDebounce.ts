import { useEffect, useState } from 'react';

/**
 * Delays updating a value until `delay` ms have passed without a change.
 *
 * Each new `value` cancels the pending timer, so only the final value in a
 * rapid burst is ever committed to state.
 *
 * @param value - The value to debounce.
 * @param delay - Quiet period in milliseconds before the value is committed.
 * @returns The debounced value.
 */
export const useDebounce = <T>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timeoutId = setTimeout(() => setDebouncedValue(value), delay);

    // Cancels on the next change and on unmount — no stale writes, no leaked timers.
    return () => clearTimeout(timeoutId);
  }, [value, delay]);

  return debouncedValue;
};
