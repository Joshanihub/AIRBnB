'use client';

import { useState, useEffect, useCallback } from 'react';

export function useAdminData<T>(fetchFn: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  // Ensure we're on client side before making API calls
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const loadData = useCallback(async () => {
    if (!isMounted) return; // Don't fetch if not mounted yet
    
    // #region agent log
    fetch('http://127.0.0.1:7393/ingest/4dd6fa1e-477c-4eb9-9569-ff63dbe5b72c', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Debug-Session-Id': '6b68a9',
      },
      body: JSON.stringify({
        sessionId: '6b68a9',
        runId: 'initial',
        hypothesisId: 'H1',
        location: 'src/hooks/useAdminData.ts:16',
        message: 'loadData start',
        data: { isMounted },
        timestamp: Date.now(),
      }),
    }).catch(() => {});
    // #endregion agent log

    try {
      setIsLoading(true);
      const result = await fetchFn();
      setData(result);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch'));
    } finally {
      setIsLoading(false);
      // #region agent log
      fetch('http://127.0.0.1:7393/ingest/4dd6fa1e-477c-4eb9-9569-ff63dbe5b72c', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Debug-Session-Id': '6b68a9',
        },
        body: JSON.stringify({
          sessionId: '6b68a9',
          runId: 'initial',
          hypothesisId: 'H1',
          location: 'src/hooks/useAdminData.ts:27',
          message: 'loadData end',
          data: { isMounted },
          timestamp: Date.now(),
        }),
      }).catch(() => {});
      // #endregion agent log
    }
  }, [isMounted, fetchFn]);

  useEffect(() => {
    if (isMounted) {
      loadData();
    }
  }, [isMounted, loadData]);

  return { data, isLoading, error, setData, refetch: loadData };
}
