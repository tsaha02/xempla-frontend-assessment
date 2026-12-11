import { useCallback, useEffect, useRef, useState } from "react";
import { getErrorMessage } from "./getErrorMessage";

/**
 * Loads data from an async API function and tracks loading/error state.
 * Used by both assessments, so the loading logic lives in one place.
 *
 * `fetcher` must be a stable function (defined outside the component),
 * otherwise the effect would re-run on every render.
 */
export function useApiData<T>(fetcher: () => Promise<T>, initialData: T) {
  const [data, setData] = useState<T>(initialData);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Edge case: if "Try again" is clicked while an older request is still running,
  // the older response could arrive last and overwrite the newer one.
  // Each request gets a number; only the latest one may update state.
  const latestRequestId = useRef(0);

  const load = useCallback(async () => {
    const requestId = ++latestRequestId.current;
    setIsLoading(true);
    setError(null);

    try {
      const result = await fetcher();
      if (requestId !== latestRequestId.current) return; // a newer request started
      setData(result);
    } catch (caught) {
      if (requestId !== latestRequestId.current) return;
      setError(getErrorMessage(caught, "Something went wrong while loading data."));
    } finally {
      if (requestId === latestRequestId.current) setIsLoading(false);
    }
  }, [fetcher]);

  useEffect(() => {
    load();
    // On unmount (e.g. switching tabs), bump the id so a late response is ignored.
    return () => {
      latestRequestId.current++;
    };
  }, [load]);

  return { data, setData, isLoading, error, reload: load };
}
