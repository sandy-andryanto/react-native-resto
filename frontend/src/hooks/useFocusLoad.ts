import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { ApiResult } from '@/types/api';

/**
 * Runs `loader` whenever the screen gains focus. The first load shows `loading`;
 * later focuses refresh silently so lists don't flash back to skeletons.
 * `loader` must be a stable reference (module-level service function or useCallback).
 */
export function useFocusLoad<T>(loader: () => Promise<ApiResult<T>>) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const hasData = useRef(false);
  const seq = useRef(0);

  const run = useCallback(async () => {
    const mine = ++seq.current;
    const res = await loader();
    if (mine !== seq.current) return; // a newer request superseded this one
    if (res.success) {
      hasData.current = true;
      setData(res.data);
      setError('');
    } else {
      setError(res.message);
    }
    setLoading(false);
    setRefreshing(false);
  }, [loader]);

  useFocusEffect(
    useCallback(() => {
      if (!hasData.current) setLoading(true);
      run();
    }, [run]),
  );

  const refresh = useCallback(() => {
    setRefreshing(true);
    run();
  }, [run]);

  const retry = useCallback(() => {
    setLoading(true);
    setError('');
    run();
  }, [run]);

  return { data, loading, refreshing, error, refresh, retry };
}
