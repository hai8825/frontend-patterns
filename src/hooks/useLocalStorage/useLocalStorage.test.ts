import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useLocalStorage } from './useLocalStorage';

describe('useLocalStorage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns the initial value when the key is absent', () => {
    const { result } = renderHook(() => useLocalStorage('theme', 'light'));

    expect(result.current[0]).toBe('light');
  });

  it('hydrates from an existing stored value', () => {
    window.localStorage.setItem('theme', JSON.stringify('dark'));

    const { result } = renderHook(() => useLocalStorage('theme', 'light'));

    expect(result.current[0]).toBe('dark');
  });

  it('persists updates to localStorage', () => {
    const { result } = renderHook(() => useLocalStorage('theme', 'light'));

    act(() => {
      result.current[1]('dark');
    });

    expect(result.current[0]).toBe('dark');
    expect(window.localStorage.getItem('theme')).toBe(JSON.stringify('dark'));
  });

  it('supports functional updates like useState', () => {
    const { result } = renderHook(() => useLocalStorage('count', 0));

    act(() => {
      result.current[1]((previous) => previous + 1);
      result.current[1]((previous) => previous + 1);
    });

    expect(result.current[0]).toBe(2);
    expect(window.localStorage.getItem('count')).toBe('2');
  });

  it('round-trips non-primitive values', () => {
    const { result } = renderHook(() => useLocalStorage<{ ids: number[] }>('filters', { ids: [] }));

    act(() => {
      result.current[1]({ ids: [1, 2, 3] });
    });

    expect(result.current[0]).toEqual({ ids: [1, 2, 3] });
  });

  it('falls back to the initial value when the stored JSON is corrupt', () => {
    window.localStorage.setItem('theme', '{not json');

    const { result } = renderHook(() => useLocalStorage('theme', 'light'));

    expect(result.current[0]).toBe('light');
  });

  it('keeps state working when localStorage throws on write', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });

    const { result } = renderHook(() => useLocalStorage('theme', 'light'));

    act(() => {
      result.current[1]('dark');
    });

    // Persistence failed, but the component still sees the new value.
    expect(result.current[0]).toBe('dark');
  });
});
