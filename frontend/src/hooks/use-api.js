import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';

// Loads a GET endpoint. The old data stays on screen while a new path loads.
export function useApi(path) {
  const [result, setResult] = useState({ path: null, data: null, error: '' });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    api(path).then(
      (data) => active && setResult({ path, data, error: '' }),
      (error) => active && setResult({ path, data: null, error: error.message }),
    );
    return () => {
      active = false;
    };
  }, [path, version]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);
  return { data: result.data, error: result.error, loading: result.path !== path, reload };
}
