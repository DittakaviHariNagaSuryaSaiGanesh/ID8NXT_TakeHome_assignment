import { useCallback, useEffect, useState } from "react";
import { getServiceUsage } from "../services/usageApi";

const EMPTY_ROWS = [];

export default function useServiceUsage({ page, limit, search, startDate, endDate }) {
  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => setRevision((value) => value + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    async function load() {
      try {
        const result = await getServiceUsage(
          { page, limit, search, startDate, endDate },
          controller.signal,
        );
        if (!controller.signal.aborted) setPayload(result);
      } catch (cause) {
        if (!controller.signal.aborted) {
          setError(cause.message || "Unable to connect to the server.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, [page, limit, search, startDate, endDate, revision]);

  return {
    rows: payload?.result || EMPTY_ROWS,
    pagination: payload?.pagination,
    loading,
    error,
    refresh,
  };
}
