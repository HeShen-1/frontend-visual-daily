import { useCallback, useEffect, useRef, useState } from 'react';
import type { TopicItem, TopicsPayload } from '../types';

interface UseTopicsOptions {
  onLoaded?: (items: TopicItem[]) => void;
}

export function useTopics(options: UseTopicsOptions = {}) {
  const [items, setItems] = useState<TopicItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const onLoadedRef = useRef(options.onLoaded);
  onLoadedRef.current = options.onLoaded;

  const requestIdRef = useRef(0);

  const reload = useCallback(() => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(false);

    fetch('./topics.json', { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<TopicsPayload>;
      })
      .then((data) => {
        if (requestId !== requestIdRef.current) return;
        const list = (data.items || []).slice().reverse();
        setItems(list);
        onLoadedRef.current?.(list);
        setLoading(false);
      })
      .catch(() => {
        if (requestId !== requestIdRef.current) return;
        setError(true);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    reload();
    return () => {
      requestIdRef.current += 1;
    };
  }, [reload]);

  return { items, loading, error, reload };
}
