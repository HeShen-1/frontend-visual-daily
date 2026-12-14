import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useScroll, useSpring } from 'motion/react';
import { TopbarDock } from './components/TopbarDock';
import { SchedulePopover } from './components/SchedulePopover';
import { CraftMarquee } from './components/CraftMarquee';
import { HeroStage } from './components/HeroStage';
import { DemoSubpage } from './components/DemoSubpage';
import { ArchiveGallery } from './components/ArchiveGallery';
import { SearchModal } from './components/SearchModal';
import { QuickDrawer } from './components/QuickDrawer';
import { SiteFooter } from './components/SiteFooter';
import { useTopics } from './hooks/useTopics';
import { useTheme } from './hooks/useTheme';
import { useSavedIds } from './hooks/useSavedIds';
import { useToastCopy } from './hooks/useToastCopy';
import { useGalleryNavigation } from './hooks/useGalleryNavigation';
import type { ViewMode, ViewportMode } from './types';

const REPO_URL = 'https://github.com/HeShen-1/frontend-visual-daily';
const REPO_BLOB_BASE = `${REPO_URL}/blob/main/`;

export const App: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const progressScaleX = useSpring(scrollYProgress, {
    stiffness: 300,
    damping: 34,
    restDelta: 0.001,
  });

  const [viewMode, setViewMode] = useState<ViewMode>('bento');
  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [featuredId, setFeaturedId] = useState<string | null>(null);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const dockWrapRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const archiveSectionRef = useRef<HTMLElement | null>(null);

  const { toastMsg, showToast, copiedId, copyPrompt } = useToastCopy();

  const { theme, toggleTheme } = useTheme({
    onToggle: (next) => showToast(next === 'dark' ? '已切换为深色模式' : '已切换为 Sketch 浅色模式'),
  });

  const { savedIds, toggleSave } = useSavedIds({
    onToggle: (id, saved) => showToast(saved ? `★ 已收藏 #${id}` : `已取消收藏 #${id}`),
  });

  const openSearch = useCallback((initialQuery = '') => {
    setScheduleOpen(false);
    setSearchQuery(initialQuery);
    setSearchOpen(true);
  }, []);

  const closeSearch = useCallback(() => {
    setSearchOpen(false);
    setSearchQuery('');
  }, []);

  const resetOverlays = useCallback(() => {
    setSearchOpen(false);
    setSearchQuery('');
    setScheduleOpen(false);
  }, []);

  const resetViewport = useCallback(() => setViewport('desktop'), []);

  const hydrateRef = useRef<((list: Parameters<typeof nav.hydrateFromUrl>[0]) => void) | null>(null);

  const { items, loading, error, reload } = useTopics({
    onLoaded: (list) => {
      if (list[0]) setFeaturedId(list[0].id);
      hydrateRef.current?.(list);
    },
  });

  const nav = useGalleryNavigation({
    items,
    onResetOverlays: resetOverlays,
    onResetViewport: resetViewport,
  });
  hydrateRef.current = nav.hydrateFromUrl;

  const featuredItem = useMemo(
    () => items.find((i) => i.id === featuredId) || items[0] || null,
    [items, featuredId]
  );

  const activeDemoItem = useMemo(
    () => (nav.activeDemoId ? items.find((i) => i.id === nav.activeDemoId) || null : null),
    [items, nav.activeDemoId]
  );

  const recentItems = useMemo(() => items.slice(0, 4), [items]);

  useEffect(() => {
    document.title = activeDemoItem
      ? `#${activeDemoItem.id} ${activeDemoItem.title} · Frontend Visual Daily`
      : 'Frontend Visual Daily · 前端每日视觉画廊';
  }, [activeDemoItem]);

  useEffect(() => {
    document.body.classList.toggle('scroll-locked', Boolean(searchOpen || nav.drawerItem));
    return () => document.body.classList.remove('scroll-locked');
  }, [searchOpen, nav.drawerItem]);

  useEffect(() => {
    if (!scheduleOpen) return;
    const onDown = (e: MouseEvent) => {
      if (dockWrapRef.current && !dockWrapRef.current.contains(e.target as Node)) {
        setScheduleOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [scheduleOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA';

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (searchOpen) closeSearch();
        else openSearch();
        return;
      }
      if (!inInput && e.key === '/' && !searchOpen && !nav.drawerItem) {
        e.preventDefault();
        openSearch();
        return;
      }
      if (!inInput && !e.metaKey && !e.ctrlKey && e.key.toLowerCase() === 't' && !searchOpen && !nav.drawerItem) {
        e.preventDefault();
        toggleTheme();
        return;
      }
      if (e.key === 'Escape') {
        if (searchOpen) closeSearch();
        else if (nav.drawerItem) nav.closeDrawer();
        else if (scheduleOpen) setScheduleOpen(false);
        else if (nav.activeDemoId) nav.closeDemoPage();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [searchOpen, nav, scheduleOpen, openSearch, closeSearch, toggleTheme]);

  return (
    <MotionConfig reducedMotion="user">
      <header className="topbar">
        <div className="topbar-inner">
          <a
            className="brand"
            href="./"
            onClick={(e) => {
              if (nav.activeDemoId) {
                e.preventDefault();
                nav.closeDemoPage();
              }
            }}
          >
            <img className="brand-icon-img" src="./brand-icon.png" alt="Frontend Visual Daily" width={30} height={30} />
            <span>Frontend Visual Daily</span>
            {items.length > 0 && <span className="brand-badge">#{String(items.length).padStart(3, '0')}</span>}
          </a>

          <div className="topbar-dock" ref={dockWrapRef}>
            <TopbarDock
              theme={theme}
              scheduleOpen={scheduleOpen}
              onToggleSchedule={() => setScheduleOpen((o) => !o)}
              onOpenSearch={() => openSearch()}
              onToggleTheme={toggleTheme}
              repoUrl={REPO_URL}
            />
            <SchedulePopover open={scheduleOpen} />
          </div>
        </div>
        <motion.div className="topbar-progress" style={{ scaleX: progressScaleX }} aria-hidden="true" />
      </header>

      <CraftMarquee items={items} onSelectConcept={(query) => openSearch(query)} />

      <main className="container">
        {activeDemoItem ? (
          <DemoSubpage
            item={activeDemoItem}
            items={items}
            theme={theme}
            viewport={viewport}
            onChangeViewport={setViewport}
            saved={savedIds.includes(activeDemoItem.id)}
            onToggleSave={toggleSave}
            copiedId={copiedId}
            onCopyPrompt={copyPrompt}
            onSelectDemo={nav.openDemoPage}
            onClose={nav.closeDemoPage}
            repoBlobBase={REPO_BLOB_BASE}
          />
        ) : (
          <>
            <HeroStage
              heroRef={heroRef}
              items={items}
              featuredItem={featuredItem}
              loading={loading}
              theme={theme}
              viewport={viewport}
              onChangeViewport={setViewport}
              onSelectFeaturedId={setFeaturedId}
              saved={Boolean(featuredItem && savedIds.includes(featuredItem.id))}
              onToggleSave={toggleSave}
              copiedId={copiedId}
              onCopyPrompt={copyPrompt}
              onOpenDemo={nav.openDemoPage}
              onOpenDrawer={nav.openDrawer}
            />

            <ArchiveGallery
              sectionRef={archiveSectionRef}
              items={items}
              loading={loading}
              error={error}
              theme={theme}
              category={nav.category}
              viewMode={viewMode}
              featuredId={featuredItem?.id ?? null}
              savedIds={savedIds}
              copiedId={copiedId}
              onSelectCategory={nav.selectCategory}
              onChangeViewMode={setViewMode}
              onReload={reload}
              onOpenDemo={nav.openDemoPage}
              onOpenDrawer={nav.openDrawer}
              onOpenSearchTag={(tag) => openSearch(tag)}
              onToggleSave={toggleSave}
              onCopyPrompt={copyPrompt}
              onLoadToStage={(item, isFeatured) => {
                if (!isFeatured) setFeaturedId(item.id);
                heroRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                showToast(isFeatured ? `#${item.id} 正在顶部展台预览` : `已将 #${item.id} 载入顶部展台`);
              }}
            />
          </>
        )}
      </main>

      <SiteFooter
        repoUrl={REPO_URL}
        totalIssues={items.length}
        recentItems={recentItems}
        onOpenDemo={nav.openDemoPage}
        onSelectCategory={(cat) =>
          nav.selectCategoryFromFooter(cat, () => {
            archiveSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          })
        }
        onOpenSearch={() => openSearch()}
      />

      <SearchModal
        open={searchOpen}
        items={items}
        query={searchQuery}
        onQueryChange={setSearchQuery}
        onClose={closeSearch}
        onSelectItem={nav.openDemoPage}
      />

      <QuickDrawer
        item={nav.drawerItem}
        saved={Boolean(nav.drawerItem && savedIds.includes(nav.drawerItem.id))}
        copied={Boolean(nav.drawerItem && copiedId === `drawer-${nav.drawerItem.id}`)}
        repoBlobBase={REPO_BLOB_BASE}
        onClose={nav.closeDrawer}
        onToggleSave={toggleSave}
        onCopyPrompt={() => nav.drawerItem && copyPrompt(nav.drawerItem.promptRecipe, `drawer-${nav.drawerItem.id}`)}
        onOpenDemo={nav.openDemoPage}
      />

      <AnimatePresence>
        {toastMsg && (
          <motion.div
            className="toast"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
          >
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
};
