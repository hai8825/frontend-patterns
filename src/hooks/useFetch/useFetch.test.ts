import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useFetch } from './useFetch';

type User = { id: number; name: string };

/** Builds a Response-alike good enough for the hook's contract. */
const jsonResponse = (body: unknown, { ok = true, status = 200 } = {}) =>
  ({ ok, status, json: async () => body }) as Response;

describe('useFetch', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('starts in a loading state with no data', () => {
    vi.spyOn(globalThis, 'fetch').mockReturnValue(new Promise<Response>(() => {}));

    const { result } = renderHook(() => useFetch<User[]>('/api/users'));

    expect(result.current.loading).toBe(true);
    expect(result.current.data).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it('returns parsed data once the request resolves', async () => {
    const users: User[] = [{ id: 1, name: 'Ada' }];
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse(users));

    const { result } = renderHook(() => useFetch<User[]>('/api/users'));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data).toEqual(users);
    expect(result.current.error).toBeNull();
  });

  it('surfaces an error for a non-ok HTTP status', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse(null, { ok: false, status: 404 }));

    const { result } = renderHook(() => useFetch<User[]>('/api/missing'));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe('Request failed with status 404');
    expect(result.current.data).toBeNull();
  });

  it('surfaces an error when the network request rejects', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network down'));

    const { result } = renderHook(() => useFetch<User[]>('/api/users'));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe('Network down');
  });

  it('surfaces an error when the body is not valid JSON', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => {
        throw new Error('Unexpected token < in JSON');
      },
    } as unknown as Response);

    const { result } = renderHook(() => useFetch<User[]>('/api/users'));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe('Unexpected token < in JSON');
  });

  it('aborts the in-flight request on unmount', async () => {
    const abortSpy = vi.spyOn(AbortController.prototype, 'abort');
    vi.spyOn(globalThis, 'fetch').mockReturnValue(new Promise<Response>(() => {}));

    const { unmount } = renderHook(() => useFetch<User[]>('/api/users'));
    unmount();

    expect(abortSpy).toHaveBeenCalled();
  });

  it('refetches and aborts the previous request when the url changes', async () => {
    const abortSpy = vi.spyOn(AbortController.prototype, 'abort');
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(jsonResponse([{ id: 1, name: 'Ada' }]));

    const { result, rerender } = renderHook(({ url }) => useFetch<User[]>(url), {
      initialProps: { url: '/api/users' },
    });
    await waitFor(() => expect(result.current.loading).toBe(false));

    rerender({ url: '/api/admins' });

    expect(abortSpy).toHaveBeenCalled();
    await waitFor(() => expect(fetchSpy).toHaveBeenCalledTimes(2));
    expect(fetchSpy).toHaveBeenLastCalledWith('/api/admins', expect.anything());
  });
});
