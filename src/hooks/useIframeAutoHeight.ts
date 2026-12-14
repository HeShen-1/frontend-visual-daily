import { useCallback, useEffect, useRef, useState } from 'react';

export function measureEmbeddedHeight(iframe: HTMLIFrameElement | null, fallback = 486): number {
  try {
    const doc = iframe?.contentDocument;
    if (!doc || !doc.body) return fallback;
    const pageEl = (doc.querySelector('.page') || doc.body.firstElementChild) as HTMLElement | null;
    if (pageEl) {
      const h = Math.ceil(pageEl.getBoundingClientRect().height + 36);
      if (h > 160) return h;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

interface UseIframeAutoHeightOptions {
  fallbackHeight?: number;
  resetKey?: string | number;
}

export function useIframeAutoHeight(options: UseIframeAutoHeightOptions = {}) {
  const { fallbackHeight = 486, resetKey } = options;
  const [frameHeight, setFrameHeight] = useState<number>(fallbackHeight);

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);
  const syncTimerRef = useRef<number | null>(null);

  const clearSyncTimer = useCallback(() => {
    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }
  }, []);

  const disconnectResizeObserver = useCallback(() => {
    resizeObserverRef.current?.disconnect();
    resizeObserverRef.current = null;
  }, []);

  const syncHeight = useCallback(() => {
    setFrameHeight(measureEmbeddedHeight(iframeRef.current, fallbackHeight));
  }, [fallbackHeight]);

  const scheduleSyncHeight = useCallback(
    (delayMs = 280) => {
      clearSyncTimer();
      syncTimerRef.current = window.setTimeout(() => {
        syncTimerRef.current = null;
        syncHeight();
      }, delayMs);
    },
    [clearSyncTimer, syncHeight]
  );

  const attachResizeObserver = useCallback(() => {
    disconnectResizeObserver();
    try {
      const pageEl = iframeRef.current?.contentDocument?.querySelector('.page');
      if (pageEl && typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(() => syncHeight());
        ro.observe(pageEl);
        resizeObserverRef.current = ro;
      }
    } catch {}
  }, [disconnectResizeObserver, syncHeight]);

  const resetHeight = useCallback(() => {
    setFrameHeight(fallbackHeight);
  }, [fallbackHeight]);

  useEffect(() => {
    return () => {
      disconnectResizeObserver();
      clearSyncTimer();
    };
  }, [resetKey, disconnectResizeObserver, clearSyncTimer]);

  return {
    iframeRef,
    frameHeight,
    syncHeight,
    scheduleSyncHeight,
    attachResizeObserver,
    disconnectResizeObserver,
    resetHeight,
  };
}
