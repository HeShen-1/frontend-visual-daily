import { useEffect, useRef, useState } from 'react';

interface UseInViewportOptions {
  /** Preload buffer around the viewport (default: 280px vertically). */
  rootMargin?: string;
  /** Visibility threshold passed to IntersectionObserver (default: 0). */
  threshold?: number;
}

/**
 * Tracks whether the referenced element intersects the viewport (expanded by `rootMargin`).
 * Falls back to `true` in environments without `IntersectionObserver`.
 */
export function useInViewport<T extends Element = HTMLDivElement>(
  options: UseInViewportOptions = {}
) {
  const { rootMargin = '280px 0px', threshold = 0 } = options;
  const ref = useRef<T | null>(null);
  const [inViewport, setInViewport] = useState<boolean>(
    () => typeof IntersectionObserver === 'undefined'
  );

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      setInViewport(true);
      return;
    }

    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (entry) {
          setInViewport(entry.isIntersecting);
        }
      },
      { rootMargin, threshold }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [rootMargin, threshold]);

  return { ref, inViewport };
}
