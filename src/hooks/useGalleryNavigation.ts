import { useCallback, useEffect, useRef, useState } from 'react';
import { CATEGORIES } from '../components/CategoryBadge';
import type { CategoryFilter, TopicItem } from '../types';

function buildUrlWithPatch(patch: Record<string, string | null>): string {
  const url = new URL(window.location.href);
  Object.entries(patch).forEach(([k, v]) => {
    if (!v || (k === 'cat' && v === 'all')) url.searchParams.delete(k);
    else url.searchParams.set(k, v);
  });
  return url.pathname + url.search + url.hash;
}

function replaceUrlQuery(patch: Record<string, string | null>): void {
  window.history.replaceState(window.history.state, '', buildUrlWithPatch(patch));
}

interface UseGalleryNavigationOptions {
  items: TopicItem[];
  onResetOverlays: () => void;
  onResetViewport: () => void;
}

export function useGalleryNavigation({
  items,
  onResetOverlays,
  onResetViewport,
}: UseGalleryNavigationOptions) {
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [activeDemoId, setActiveDemoId] = useState<string | null>(null);
  const [drawerItem, setDrawerItem] = useState<TopicItem | null>(null);

  const savedScrollYRef = useRef<number>(0);
  const pushedDemoHistoryRef = useRef<boolean>(false);

  const hydrateFromUrl = useCallback((list: TopicItem[]) => {
    const params = new URLSearchParams(window.location.search);
    const initCat = params.get('cat') as CategoryFilter | null;
    if (initCat && CATEGORIES.some((c) => c.key === initCat)) {
      setCategory(initCat);
    }
    const initDemo = params.get('demo');
    if (initDemo && list.some((i) => i.id === initDemo)) {
      setActiveDemoId(initDemo);
      return;
    }
    const initIssue = params.get('issue');
    if (initIssue) {
      const found = list.find((i) => i.id === initIssue);
      if (found) setDrawerItem(found);
    }
  }, []);

  const selectCategory = useCallback((cat: CategoryFilter) => {
    setCategory(cat);
    replaceUrlQuery({ cat });
  }, []);

  const selectCategoryFromFooter = useCallback(
    (cat: CategoryFilter, onAfter?: () => void) => {
      if (activeDemoId) {
        pushedDemoHistoryRef.current = false;
        setActiveDemoId(null);
      }
      setCategory(cat);
      replaceUrlQuery({ demo: null, cat });
      if (onAfter) window.requestAnimationFrame(onAfter);
    },
    [activeDemoId]
  );

  const openDemoPage = useCallback(
    (item: TopicItem) => {
      if (!activeDemoId) savedScrollYRef.current = window.scrollY;
      setDrawerItem(null);
      onResetOverlays();
      onResetViewport();
      setActiveDemoId(item.id);

      const nextHref = buildUrlWithPatch({ demo: item.id, issue: null });
      if (activeDemoId) {
        window.history.replaceState({ demo: item.id }, '', nextHref);
      } else {
        pushedDemoHistoryRef.current = true;
        window.history.pushState({ demo: item.id }, '', nextHref);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [activeDemoId, onResetOverlays, onResetViewport]
  );

  const closeDemoPage = useCallback(() => {
    if (pushedDemoHistoryRef.current) {
      pushedDemoHistoryRef.current = false;
      window.history.back();
      return;
    }
    setActiveDemoId(null);
    replaceUrlQuery({ demo: null });
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: savedScrollYRef.current, behavior: 'auto' });
    });
  }, []);

  const openDrawer = useCallback(
    (item: TopicItem) => {
      onResetOverlays();
      setDrawerItem(item);
      replaceUrlQuery({ issue: item.id });
    },
    [onResetOverlays]
  );

  const closeDrawer = useCallback(() => {
    setDrawerItem(null);
    replaceUrlQuery({ issue: null });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      const nextDemo = params.get('demo');
      const nextCat = params.get('cat') as CategoryFilter | null;
      const nextIssue = params.get('issue');

      setCategory(nextCat && CATEGORIES.some((c) => c.key === nextCat) ? nextCat : 'all');

      if (nextDemo && items.some((i) => i.id === nextDemo)) {
        onResetViewport();
        setActiveDemoId(nextDemo);
        setDrawerItem(null);
      } else {
        pushedDemoHistoryRef.current = false;
        setActiveDemoId(null);
        setDrawerItem(nextIssue ? items.find((i) => i.id === nextIssue) || null : null);
        window.requestAnimationFrame(() => {
          window.scrollTo({ top: savedScrollYRef.current, behavior: 'auto' });
        });
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [items, onResetViewport]);

  return {
    category,
    activeDemoId,
    drawerItem,
    hydrateFromUrl,
    selectCategory,
    selectCategoryFromFooter,
    openDemoPage,
    closeDemoPage,
    openDrawer,
    closeDrawer,
  };
}
