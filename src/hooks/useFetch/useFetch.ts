import { useEffect, useState } from 'react';

export type UseFetchResult<T> = {
  data: T | null;
  loading: boolean;
  error: string | null;
};

/**
 * Fetches JSON from `url` with loading, error, and cancellation handled.
 *
 * The in-flight request is aborted when `url` changes or the component
 * unmounts, so a slow response can never overwrite newer state.
 *
 * @typeParam T - Expected shape of the parsed response body.
 * @param url - The endpoint to fetch.
 * @returns `{ data, loading, error }` for the current url.
 */
export const useFetch = <T>(url: string): UseFetchResult<T> => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    // Reset per-url so a previous result never bleeds into the new request.
    setData(null);
    setError(null);
    setLoading(true);

    const run = async (): Promise<void> => {
      try {
        const response = await fetch(url, { signal: controller.signal });

        // fetch only rejects on network failure — HTTP errors must be checked.
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        const json = (await response.json()) as T;
        setData(json);
        setError(null);
      } catch (caught) {
        // An abort is an intentional cancellation, not an error to surface.
        if (controller.signal.aborted) return;

        setError(caught instanceof Error ? caught.message : 'Unknown error');
        setData(null);
      } finally {
        // Skip the state write entirely if we were cancelled.
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    void run();

    return () => controller.abort();
  }, [url]);

  return { data, loading, error };
};
