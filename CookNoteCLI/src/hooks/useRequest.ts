import { useEffect, useState } from 'react';
export function useRequest<T>(request: () => Promise<T>, delay = 0) {
  const [version, setVersion] = useState(0);
  const [result, set] = useState<{
    request: () => Promise<T>;
    version: number;
    data?: T;
    error?: string;
  }>();
  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      request()
        .then(data => {
          if (active) set({ request, version, data });
        })
        .catch(e => {
          if (active)
            set({
              request,
              version,
              error: e instanceof Error ? e.message : 'Request failed.',
            });
        });
    }, delay);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [request, version, delay]);
  const current =
    result?.request === request && version === result.version
      ? result
      : undefined;
  return {
    busy: !current,
    data: current?.data,
    error: current?.error,
    retry: () => setVersion(v => v + 1),
  };
}
