import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import {
  Accessibility,
  AlarmClock,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Code2,
  Copy,
  ExternalLink,
  LayoutGrid,
  List,
  Monitor,
  Moon,
  MousePointerClick,
  Palette,
  RotateCw,
  Search,
  Smartphone,
  Sparkles,
  Sun,
  Tablet,
  X,
} from 'lucide-react';
import { IconButton } from './components/IconButton';
import type { CategoryFilter, TopicItem, TopicsPayload, ViewMode, ViewportMode } from './types';

const CATEGORIES: { key: CategoryFilter; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: '视觉质感', label: '视觉质感' },
  { key: '微交互与动效', label: '微交互与动效' },
  { key: '布局与结构', label: '布局与结构' },
  { key: 'B端实战', label: 'B端实战' },
  { key: 'saved', label: '收藏' },
];

const REPO_URL = 'https://github.com/HeShen-1/frontend-visual-daily';
const REPO_BLOB_BASE = `${REPO_URL}/blob/main/`;

function catClass(cat: string): string {
  if (cat === '视觉质感') return 'cat-pill cat-visual';
  if (cat === '微交互与动效') return 'cat-pill cat-motion';
  if (cat === '布局与结构') return 'cat-pill cat-layout';
  return 'cat-pill cat-b2b';
}

function getCountdownToNext9AM(): string {
  const now = new Date();
  const next = new Date(now);
  next.setHours(9, 0, 0, 0);
  if (now >= next) next.setDate(next.getDate() + 1);
  const diffSec = Math.max(0, Math.floor((next.getTime() - now.getTime()) / 1000));
  const h = String(Math.floor(diffSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
  const s = String(diffSec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

const GitHubMark: React.FC<{ size?: number }> = ({ size = 17 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 .5C5.65.5.5 5.66.5 12.03c0 5.1 3.3 9.42 7.88 10.95.58.1.79-.25.79-.56 0-.27-.01-1.17-.02-2.13-3.2.7-3.88-1.36-3.88-1.36-.52-1.34-1.28-1.7-1.28-1.7-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.2 1.77 1.2 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.71 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.18 1.18a11.03 11.03 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.77.11 3.06.74.81 1.19 1.84 1.19 3.1 0 4.44-2.7 5.41-5.27 5.7.41.36.78 1.06.78 2.15 0 1.55-.01 2.8-.01 3.18 0 .31.21.67.8.56A11.54 11.54 0 0 0 23.5 12.03C23.5 5.66 18.35.5 12 .5Z" />
  </svg>
);

const CardThumbnail: React.FC<{
  item: TopicItem;
  saved: boolean;
  onOpen: () => void;
  onToggleSave: (e: React.MouseEvent) => void;
}> = ({ item, saved, onOpen, onToggleSave }) => {
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      className="thumb-box"
      role="button"
      tabIndex={0}
      aria-label={`查看 #${item.id} ${item.title} 四维拆解与 Prompt`}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}
    >
      <div className={`thumb-skeleton skel ${loaded ? 'hidden' : ''}`} aria-hidden="true" />
      <iframe
        className={`thumb-frame ${loaded ? 'loaded' : ''}`}
        src={`${item.demoPath}?thumb=1`}
        loading="lazy"
        tabIndex={-1}
        aria-hidden="true"
        title={`${item.title} 缩略预览`}
        onLoad={() => setLoaded(true)}
      />
      <button
        type="button"
        className={`card-bookmark-fab ${saved ? 'saved' : ''}`}
        aria-label={saved ? '取消收藏' : '收藏本期'}
        title={saved ? '取消收藏' : '收藏本期'}
        onClick={onToggleSave}
      >
        <Bookmark size={14} fill={saved ? 'currentColor' : 'none'} />
      </button>
      <div className="thumb-overlay">
        <span className="thumb-badge">查看拆解与 Prompt →</span>
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  const [items, setItems] = useState<TopicItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'
  );
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('bento');
  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [stageMinHeight, setStageMinHeight] = useState<number>(496);

  const [featuredId, setFeaturedId] = useState<string | null>(null);
  const [stageLoaded, setStageLoaded] = useState(false);
  const [stageReloadKey, setStageReloadKey] = useState(0);

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('fvd-saved');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [countdown, setCountdown] = useState(getCountdownToNext9AM);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearchIdx, setActiveSearchIdx] = useState(0);

  const [drawerItem, setDrawerItem] = useState<TopicItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const stageFrameRef = useRef<HTMLIFrameElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const dockRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const archiveStageRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  /**
   * Prevents browser Scroll Clamping (viewport jump) when switching from a
   * taller archive tab/view to a shorter or empty tab while scrolled near the bottom.
   */
  const preserveScrollAnchor = useCallback(() => {
    const el = archiveStageRef.current;
    if (!el) return;
    const prevHeight = el.offsetHeight;
    const rect = el.getBoundingClientRect();
    const docHeight = document.documentElement.scrollHeight;
    const belowHeight = Math.max(0, docHeight - (window.scrollY + rect.bottom));
    const neededToFillViewport = Math.ceil(window.innerHeight - rect.top - belowHeight);
    const nextFloor = Math.max(496, Math.min(prevHeight, neededToFillViewport));
    setStageMinHeight(nextFloor);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2200);
  }, []);

  const updateUrlQuery = useCallback((patch: Record<string, string | null>) => {
    const url = new URL(window.location.href);
    Object.entries(patch).forEach(([k, v]) => {
      if (!v || (k === 'cat' && v === 'all')) url.searchParams.delete(k);
      else url.searchParams.set(k, v);
    });
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
  }, []);

  const loadTopics = useCallback(() => {
    setLoading(true);
    setError(false);
    fetch('./topics.json', { cache: 'no-store' })
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<TopicsPayload>;
      })
      .then((data) => {
        const list = (data.items || []).slice().reverse();
        setItems(list);
        if (list[0]) setFeaturedId(list[0].id);

        const params = new URLSearchParams(window.location.search);
        const initCat = params.get('cat') as CategoryFilter | null;
        if (initCat && CATEGORIES.some((c) => c.key === initCat)) {
          setCategory(initCat);
        }
        const initIssue = params.get('issue');
        if (initIssue) {
          const found = list.find((i) => i.id === initIssue);
          if (found) setDrawerItem(found);
        }
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadTopics();
  }, [loadTopics]);

  /* Countdown ticker */
  useEffect(() => {
    const id = window.setInterval(() => setCountdown(getCountdownToNext9AM()), 1000);
    return () => window.clearInterval(id);
  }, []);

  /* Sync theme to DOM + embedded Hero iframe */
  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      if (next === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
      else document.documentElement.removeAttribute('data-theme');
      try {
        localStorage.setItem('fvd-theme', next);
      } catch {}
      stageFrameRef.current?.contentWindow?.postMessage({ type: 'fvd-theme', theme: next }, '*');
      showToast(next === 'dark' ? '已切换为深色模式' : '已切换为 Sketch 浅色模式');
      return next;
    });
  }, [showToast]);

  /* Lock background scroll when modal or drawer is open */
  useEffect(() => {
    document.body.classList.toggle('scroll-locked', Boolean(searchOpen || drawerItem));
    return () => document.body.classList.remove('scroll-locked');
  }, [searchOpen, drawerItem]);

  /* Close schedule popover on outside click */
  useEffect(() => {
    if (!scheduleOpen) return;
    const onDown = (e: MouseEvent) => {
      if (dockRef.current && !dockRef.current.contains(e.target as Node)) {
        setScheduleOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [scheduleOpen]);

  const toggleSave = useCallback(
    (id: string) => {
      setSavedIds((prev) => {
        const exists = prev.includes(id);
        const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
        try {
          localStorage.setItem('fvd-saved', JSON.stringify(next));
        } catch {}
        showToast(exists ? `已取消收藏 #${id}` : `★ 已收藏 #${id}`);
        return next;
      });
    },
    [showToast]
  );

  const copyPrompt = useCallback(
    async (text: string | undefined, key: string) => {
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        setCopiedId(key);
        showToast('✓ 已复制 AI Prompt Recipe 到剪贴板');
        window.setTimeout(() => setCopiedId((cur) => (cur === key ? null : cur)), 1800);
      } catch {
        window.prompt('请手动复制 Prompt：', text);
      }
    },
    [showToast]
  );

  const openDrawer = useCallback(
    (item: TopicItem) => {
      setSearchOpen(false);
      setScheduleOpen(false);
      setDrawerItem(item);
      updateUrlQuery({ issue: item.id });
    },
    [updateUrlQuery]
  );

  const closeDrawer = useCallback(() => {
    setDrawerItem(null);
    updateUrlQuery({ issue: null });
  }, [updateUrlQuery]);

  const featuredItem = useMemo(
    () => items.find((i) => i.id === featuredId) || items[0] || null,
    [items, featuredId]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: items.length, saved: savedIds.length };
    items.forEach((i) => {
      counts[i.category] = (counts[i.category] || 0) + 1;
    });
    return counts;
  }, [items, savedIds]);

  const filteredItems = useMemo(() => {
    if (category === 'all') return items;
    if (category === 'saved') return items.filter((i) => savedIds.includes(i.id));
    return items.filter((i) => i.category === category);
  }, [items, category, savedIds]);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => {
      const hay = `${item.id} ${item.title} ${item.term} ${item.category} ${item.summary} ${(item.tags || []).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [items, searchQuery]);

  /* Global keyboard shortcuts */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA';

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((o) => !o);
        setScheduleOpen(false);
        return;
      }
      if (!inInput && e.key === '/' && !searchOpen && !drawerItem) {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }
      if (!inInput && !e.metaKey && !e.ctrlKey && e.key.toLowerCase() === 't' && !searchOpen && !drawerItem) {
        e.preventDefault();
        toggleTheme();
        return;
      }
      if (e.key === 'Escape') {
        if (searchOpen) setSearchOpen(false);
        else if (drawerItem) closeDrawer();
        else if (scheduleOpen) setScheduleOpen(false);
        return;
      }
      if (searchOpen && searchMatches.length) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setActiveSearchIdx((i) => (i + 1) % searchMatches.length);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setActiveSearchIdx((i) => (i - 1 + searchMatches.length) % searchMatches.length);
        } else if (e.key === 'Enter') {
          e.preventDefault();
          const target = searchMatches[activeSearchIdx] || searchMatches[0];
          if (target) openDrawer(target);
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [searchOpen, drawerItem, scheduleOpen, searchMatches, activeSearchIdx, openDrawer, closeDrawer, toggleTheme]);

  useEffect(() => {
    if (searchOpen) {
      setActiveSearchIdx(0);
      window.setTimeout(() => searchInputRef.current?.focus(), 30);
    } else {
      setSearchQuery('');
    }
  }, [searchOpen]);

  const viewportWidth = viewport === 'desktop' ? '100%' : viewport === 'tablet' ? '768px' : '390px';

  return (
    <>
      {/* Topbar: Bespoke AI-crafted Brand Icon + Pure Icon-only Action Dock */}
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="./">
            <img className="brand-icon-img" src="./brand-icon.png" alt="Frontend Visual Daily" width={30} height={30} />
            <span>Frontend Visual Daily</span>
            {items.length > 0 && <span className="brand-badge">#{String(items.length).padStart(3, '0')}</span>}
          </a>

          <div className="topbar-dock" ref={dockRef}>
            <IconButton
              label="每天 09:00 自动更新"
              dotColor="#d5910c"
              active={scheduleOpen}
              ariaExpanded={scheduleOpen}
              onClick={() => setScheduleOpen((o) => !o)}
            >
              <AlarmClock size={17} strokeWidth={1.8} />
            </IconButton>

            <IconButton
              label="搜索画廊"
              shortcut="⌘K"
              onClick={() => {
                setScheduleOpen(false);
                setSearchOpen(true);
              }}
            >
              <Search size={17} strokeWidth={1.8} />
            </IconButton>

            <IconButton
              label={theme === 'dark' ? '切换浅色模式' : '切换深色模式'}
              shortcut="T"
              ariaPressed={theme === 'dark'}
              onClick={toggleTheme}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  initial={{ rotate: -35, opacity: 0, scale: 0.75 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 35, opacity: 0, scale: 0.75 }}
                  transition={{ duration: 0.16 }}
                  style={{ display: 'inline-flex' }}
                >
                  {theme === 'dark' ? <Sun size={17} strokeWidth={1.8} /> : <Moon size={17} strokeWidth={1.8} />}
                </motion.span>
              </AnimatePresence>
            </IconButton>

            <IconButton label="GitHub 仓库 ↗" href={REPO_URL}>
              <GitHubMark size={17} />
            </IconButton>

            {/* Schedule Popover attached to Alarm Clock */}
            <AnimatePresence>
              {scheduleOpen && (
                <motion.div
                  className="schedule-popover"
                  role="dialog"
                  aria-label="每日更新计划"
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                >
                  <div className="sched-head">
                    <span className="sched-title">
                      <AlarmClock size={14} /> 每日 09:00 更新节奏
                    </span>
                    <span className="sched-countdown">距下期 {countdown}</span>
                  </div>
                  <div className="sched-rows">
                    <div className="sched-row">
                      <span className="sched-day">周二 · 周四</span>
                      <span>B 端后台实战（表格 / 表单 / 状态机）</span>
                    </div>
                    <div className="sched-row">
                      <span className="sched-day">其余日期</span>
                      <span>视觉质感 · 微交互动效 · 现代布局轮换</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      <main className="container">
        {/* Hero + Live Interactive Workbench Stage */}
        <section className="hero" ref={heroRef} aria-label="精选实时交互展台">
          <div className="hero-head">
            <div>
              <div className="hero-eyebrow">
                <span className="new-flag">DAILY</span>
                <span className="eyebrow-text">UI · UX · DX · AX · Visual Craft Gallery</span>
              </div>
              <h1>
                每天一个前端视觉细节，
                <br />
                看懂质感，直接复用。
              </h1>
              <p className="hero-sub">收录可交互视觉小样、四维体验拆解与 AI Prompt Recipe。点开即玩，复制即用。</p>
            </div>

            {featuredItem && (
              <div className="hero-actions">
                <a className="btn btn-halo" href={featuredItem.demoPath} target="_blank" rel="noreferrer">
                  <span>打开当前 Demo</span>
                  <ExternalLink size={15} />
                </a>
                {featuredItem.promptRecipe && (
                  <button
                    className={`btn btn-surface ${copiedId === `hero-${featuredItem.id}` ? 'btn-copied' : ''}`}
                    type="button"
                    onClick={() => copyPrompt(featuredItem.promptRecipe, `hero-${featuredItem.id}`)}
                  >
                    {copiedId === `hero-${featuredItem.id}` ? <Check size={15} /> : <Copy size={15} />}
                    <span>{copiedId === `hero-${featuredItem.id}` ? '已复制 Prompt' : '复制本期 AI Prompt'}</span>
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="featured-bento">
            <div className="featured-bar">
              <div className="featured-meta">
                {featuredItem ? (
                  <>
                    <span className="mono-id">#{featuredItem.id}</span>
                    <span className="featured-title">{featuredItem.title}</span>
                    <span className={catClass(featuredItem.category)}>{featuredItem.category}</span>
                    <span className="featured-term">{featuredItem.term}</span>
                  </>
                ) : (
                  <span className="skel" style={{ width: 200, height: 18, display: 'inline-block' }} />
                )}
              </div>

              {featuredItem && (
                <div className="featured-controls">
                  {/* Responsive Viewport Preview Switcher */}
                  <div className="vp-tray" role="group" aria-label="切换预览视口宽度">
                    {(
                      [
                        { key: 'desktop', icon: Monitor, title: '桌面全宽 (100%)' },
                        { key: 'tablet', icon: Tablet, title: '平板视口 (768px)' },
                        { key: 'mobile', icon: Smartphone, title: '手机视口 (390px)' },
                      ] as const
                    ).map(({ key, icon: Icon, title }) => (
                      <button
                        key={key}
                        type="button"
                        className={`vp-btn ${viewport === key ? 'active' : ''}`}
                        title={title}
                        aria-label={title}
                        onClick={() => setViewport(key)}
                      >
                        {viewport === key && (
                          <motion.span
                            layoutId="vp-pill"
                            className="vp-pill-bg"
                            transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                          />
                        )}
                        <Icon size={14} />
                      </button>
                    ))}
                  </div>

                  {items.length > 1 && (
                    <>
                      <button
                        type="button"
                        className="stage-mini-icon-btn"
                        title="上一期"
                        aria-label="上一期"
                        onClick={() => {
                          const idx = items.findIndex((i) => i.id === featuredItem.id);
                          const next = items[(idx + 1) % items.length];
                          setStageLoaded(false);
                          setFeaturedId(next.id);
                        }}
                      >
                        <ArrowLeft size={14} />
                      </button>
                      <button
                        type="button"
                        className="stage-mini-icon-btn"
                        title="下一期"
                        aria-label="下一期"
                        onClick={() => {
                          const idx = items.findIndex((i) => i.id === featuredItem.id);
                          const prev = items[(idx - 1 + items.length) % items.length];
                          setStageLoaded(false);
                          setFeaturedId(prev.id);
                        }}
                      >
                        <ArrowRight size={14} />
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    className="stage-mini-icon-btn"
                    title="重载当前 Demo"
                    aria-label="重载当前 Demo"
                    onClick={() => {
                      setStageLoaded(false);
                      setStageReloadKey((k) => k + 1);
                    }}
                  >
                    <RotateCw size={14} />
                  </button>

                  <button
                    type="button"
                    className={`stage-mini-icon-btn ${savedIds.includes(featuredItem.id) ? 'bookmarked' : ''}`}
                    title={savedIds.includes(featuredItem.id) ? '取消收藏' : '收藏本期'}
                    aria-label={savedIds.includes(featuredItem.id) ? '取消收藏' : '收藏本期'}
                    onClick={() => toggleSave(featuredItem.id)}
                  >
                    <Bookmark size={14} fill={savedIds.includes(featuredItem.id) ? 'currentColor' : 'none'} />
                  </button>

                  <button className="btn btn-surface btn-sm" type="button" onClick={() => openDrawer(featuredItem)}>
                    <Sparkles size={14} />
                    <span>四维拆解与 Prompt</span>
                  </button>
                </div>
              )}
            </div>

            <div className="featured-viewport-canvas">
              <motion.div
                className="featured-frame-shell"
                animate={{ width: viewportWidth }}
                transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              >
                <div className={`stage-skeleton ${stageLoaded && !loading ? 'hidden' : ''}`} aria-hidden="true">
                  <div className="skel" style={{ width: '36%', height: 20, margin: '0 auto' }} />
                  <div className="skel" style={{ width: '66%', height: 14, margin: '0 auto' }} />
                  <div className="skel" style={{ width: '78%', height: 230, margin: '8px auto 0', borderRadius: 16 }} />
                </div>

                {featuredItem && (
                  <iframe
                    key={`${featuredItem.id}-${stageReloadKey}`}
                    ref={stageFrameRef}
                    className={`featured-frame ${stageLoaded ? 'loaded' : ''}`}
                    src={`${featuredItem.demoPath}?embed=1&theme=${theme}`}
                    title="精选视觉小样实时交互预览"
                    loading="eager"
                    onLoad={() => {
                      setStageLoaded(true);
                      stageFrameRef.current?.contentWindow?.postMessage({ type: 'fvd-theme', theme }, '*');
                    }}
                  />
                )}
              </motion.div>
            </div>
          </div>
        </section>

        {/* Archive Section with Framer Motion Shared Layout Filter Bar */}
        <section aria-label="往期画廊归档">
          <div className="archive-head">
            <div className="archive-title-group">
              <h2 className="section-title">视觉画廊归档</h2>
              {!loading && (
                <span className="section-count">
                  ({filteredItems.length}/{items.length})
                </span>
              )}
            </div>

            <div className="archive-controls">
              <div className="filters-bar" role="tablist" aria-label="按分类筛选">
                {CATEGORIES.map(({ key, label }) => {
                  const active = category === key;
                  const count = categoryCounts[key] || 0;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      className={`filter-tab ${active ? 'active' : ''}`}
                      onClick={() => {
                        preserveScrollAnchor();
                        setCategory(key);
                        updateUrlQuery({ cat: key });
                      }}
                    >
                      {active && (
                        <motion.span
                          layoutId="cat-active-pill"
                          className="filter-active-pill"
                          transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                        />
                      )}
                      {key === 'saved' && <Bookmark size={12} fill={active ? 'currentColor' : 'none'} />}
                      <span>{label}</span>
                      <span className="filter-count">{count}</span>
                    </button>
                  );
                })}
              </div>

              <div className="vp-tray" role="group" aria-label="切换画廊视图">
                <button
                  type="button"
                  className={`vp-btn ${viewMode === 'bento' ? 'active' : ''}`}
                  title="Bento 卡片视图"
                  aria-label="Bento 卡片视图"
                  onClick={() => {
                    preserveScrollAnchor();
                    setViewMode('bento');
                  }}
                >
                  {viewMode === 'bento' && (
                    <motion.span
                      layoutId="view-mode-pill"
                      className="vp-pill-bg"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    />
                  )}
                  <LayoutGrid size={14} />
                </button>
                <button
                  type="button"
                  className={`vp-btn ${viewMode === 'list' ? 'active' : ''}`}
                  title="紧凑名录视图"
                  aria-label="紧凑名录视图"
                  onClick={() => {
                    preserveScrollAnchor();
                    setViewMode('list');
                  }}
                >
                  {viewMode === 'list' && (
                    <motion.span
                      layoutId="view-mode-pill"
                      className="vp-pill-bg"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    />
                  )}
                  <List size={14} />
                </button>
              </div>
            </div>
          </div>

          <div className="archive-stage" ref={archiveStageRef} style={{ minHeight: stageMinHeight }}>
          {loading ? (
            <div className="grid">
              {[0, 1, 2].map((n) => (
                <div key={n} className="card" aria-hidden="true">
                  <div className="skel" style={{ height: 196, borderRadius: 0 }} />
                  <div className="card-body">
                    <div className="skel" style={{ height: 14, width: '42%' }} />
                    <div className="skel" style={{ height: 24, width: '68%' }} />
                    <div className="skel" style={{ height: 14, width: '90%' }} />
                    <div className="skel" style={{ height: 14, width: '78%' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="empty">
              <h3>索引加载失败</h3>
              <p>网络异常或仓库同步中，请点击下方按钮重试。</p>
              <button className="btn btn-surface btn-sm" type="button" onClick={loadTopics}>
                重新加载
              </button>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="empty">
              <h3>{category === 'saved' ? '还没有收藏任何期数' : '该分类暂无收录'}</h3>
              <p>
                {category === 'saved'
                  ? '点击任意卡片右上角或展台工具栏的书签图标，即可把常翻阅的视觉方案收入收藏夹。'
                  : '每天早上 09:00 自动更新（周二四 B 端实战，其余日期视觉 / 动效 / 布局轮换）。'}
              </p>
              <button
                className="btn btn-surface btn-sm"
                type="button"
                onClick={() => {
                  preserveScrollAnchor();
                  setCategory('all');
                  updateUrlQuery({ cat: 'all' });
                }}
              >
                查看全部期数
              </button>
            </div>
          ) : viewMode === 'bento' ? (
            <LayoutGroup>
              <div className="grid">
                <AnimatePresence mode="popLayout">
                  {filteredItems.map((item) => {
                    const saved = savedIds.includes(item.id);
                    const isCopied = copiedId === `card-${item.id}`;
                    return (
                      <motion.article
                        layout
                        key={item.id}
                        className="card"
                        initial={{ opacity: 0, y: 10, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <CardThumbnail
                          item={item}
                          saved={saved}
                          onOpen={() => openDrawer(item)}
                          onToggleSave={(e) => {
                            e.stopPropagation();
                            toggleSave(item.id);
                          }}
                        />

                        <div className="card-body">
                          <div className="card-meta">
                            <span className="mono-id">
                              #{item.id} · {item.date}
                            </span>
                            <span className={catClass(item.category)}>{item.category}</span>
                          </div>

                          <h3 className="card-title">
                            <button className="card-title-btn" type="button" onClick={() => openDrawer(item)}>
                              {item.title}
                            </button>
                          </h3>

                          <div className="card-term">{item.term}</div>
                          <p className="card-summary">{item.summary}</p>

                          {item.tags && item.tags.length > 0 && (
                            <div className="tag-row">
                              {item.tags.slice(0, 4).map((tag) => (
                                <button
                                  key={tag}
                                  type="button"
                                  className="tag-chip"
                                  onClick={() => {
                                    setSearchOpen(true);
                                    window.setTimeout(() => setSearchQuery(tag), 10);
                                  }}
                                >
                                  #{tag}
                                </button>
                              ))}
                            </div>
                          )}

                          <div className="card-actions">
                            <div className="card-actions-left">
                              <button className="btn btn-chip btn-sm" type="button" onClick={() => openDrawer(item)}>
                                四维拆解
                              </button>
                              {item.promptRecipe && (
                                <button
                                  className={`btn btn-surface btn-sm ${isCopied ? 'btn-copied' : ''}`}
                                  type="button"
                                  onClick={() => copyPrompt(item.promptRecipe, `card-${item.id}`)}
                                >
                                  {isCopied ? <Check size={13} /> : <Copy size={13} />}
                                  <span>{isCopied ? '已复制' : 'Prompt'}</span>
                                </button>
                              )}
                              {items.length > 1 && featuredItem?.id !== item.id && (
                                <button
                                  className="btn btn-surface btn-sm"
                                  type="button"
                                  onClick={() => {
                                    setStageLoaded(false);
                                    setFeaturedId(item.id);
                                    heroRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                    showToast(`已将 #${item.id} 载入顶部展台`);
                                  }}
                                >
                                  展台
                                </button>
                              )}
                            </div>
                            <a className="btn btn-surface btn-sm" href={item.demoPath} target="_blank" rel="noreferrer">
                              <span>Demo</span>
                              <ExternalLink size={13} />
                            </a>
                          </div>
                        </div>
                      </motion.article>
                    );
                  })}
                </AnimatePresence>

                {category === 'all' && filteredItems.length < 3 && (
                  <aside className="upcoming-card" aria-label="下一期预告">
                    <div>
                      <span className="upcoming-pill">
                        <span className="amber-dot" />
                        下一期倒计时 · {countdown}
                      </span>
                      <h3 className="upcoming-title">每日视觉持续更新中</h3>
                      <p className="upcoming-desc">
                        周二 / 周四聚焦 B 端后台实战细节，其余日期轮换视觉质感、微交互动效与现代布局系统。每期均附可交互小样与 AI Prompt Recipe。
                      </p>
                      <div className="tag-row" style={{ marginTop: 14 }}>
                        {['Bento Grid', 'Spring Motion', 'Skeleton UI', 'Tabular Nums'].map((t) => (
                          <span key={t} className="tag-chip" style={{ cursor: 'default' }}>
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="mono-id">NEXT ISSUE · #{String(items.length + 1).padStart(3, '0')}</div>
                  </aside>
                )}
              </div>
            </LayoutGroup>
          ) : (
            <div className="list-view">
              {filteredItems.map((item) => {
                const isCopied = copiedId === `list-${item.id}`;
                return (
                  <div key={item.id} className="list-row">
                    <div className="list-row-main">
                      <span className="mono-id">
                        #{item.id} · {item.date}
                      </span>
                      <span className={catClass(item.category)}>{item.category}</span>
                      <button type="button" className="list-row-title" onClick={() => openDrawer(item)}>
                        {item.title}
                      </button>
                      <span className="featured-term">{item.term}</span>
                    </div>
                    <div className="card-actions-left">
                      <button className="btn btn-chip btn-sm" type="button" onClick={() => openDrawer(item)}>
                        四维拆解
                      </button>
                      {item.promptRecipe && (
                        <button
                          className={`btn btn-surface btn-sm ${isCopied ? 'btn-copied' : ''}`}
                          type="button"
                          onClick={() => copyPrompt(item.promptRecipe, `list-${item.id}`)}
                        >
                          {isCopied ? <Check size={13} /> : <Copy size={13} />}
                          <span>{isCopied ? '已复制' : 'Prompt'}</span>
                        </button>
                      )}
                      <a className="btn btn-surface btn-sm" href={item.demoPath} target="_blank" rel="noreferrer">
                        <span>Demo</span>
                        <ExternalLink size={13} />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          </div>
        </section>
      </main>

      <footer>
        <div className="footer-inner">
          <span>Frontend Visual Daily · Styled with Sketch DESIGN.md</span>
          <span>Built with React · TypeScript · Framer Motion · GitHub Pages</span>
        </div>
      </footer>

      {/* Spring Command Palette Search Modal (⌘K) */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setSearchOpen(false);
            }}
          >
            <motion.div
              className="search-modal"
              role="dialog"
              aria-modal="true"
              aria-label="搜索视觉画廊"
              initial={{ opacity: 0, y: -14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 440, damping: 32 }}
            >
              <div className="search-modal-head">
                <Search size={18} color="var(--ink-muted)" />
                <input
                  ref={searchInputRef}
                  className="modal-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setActiveSearchIdx(0);
                  }}
                  placeholder="搜索期号、术语（如 Glassmorphism）、标签或分类…"
                  autoComplete="off"
                />
                <button className="btn btn-chip btn-sm" type="button" onClick={() => setSearchOpen(false)}>
                  ESC
                </button>
              </div>

              <div className="search-results" role="listbox">
                {searchMatches.length === 0 ? (
                  <div className="search-empty">没有找到与「{searchQuery}」匹配的视觉条目</div>
                ) : (
                  searchMatches.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      role="option"
                      aria-selected={idx === activeSearchIdx}
                      className={`search-item ${idx === activeSearchIdx ? 'active' : ''}`}
                      onMouseEnter={() => setActiveSearchIdx(idx)}
                      onClick={() => openDrawer(item)}
                    >
                      <div className="search-item-main">
                        <div className="search-item-title">
                          <span className="mono-id">#{item.id}</span>
                          <span>{item.title}</span>
                        </div>
                        <div className="search-item-sub">{item.term}</div>
                      </div>
                      <span className={catClass(item.category)}>{item.category}</span>
                    </button>
                  ))
                )}
              </div>

              <div className="search-modal-foot">
                <div className="search-hints">
                  <span>
                    <span className="keycap">↑</span> <span className="keycap">↓</span> 选择
                  </span>
                  <span>
                    <span className="keycap">↵</span> 打开详情
                  </span>
                </div>
                <span>{searchMatches.length} 条结果</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Spring Slide-over 4D Detail Drawer */}
      <AnimatePresence>
        {drawerItem && (
          <>
            <motion.div
              className="drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={closeDrawer}
            />
            <motion.aside
              className="drawer"
              role="dialog"
              aria-modal="true"
              aria-labelledby="drawerTitle"
              initial={{ x: '104%' }}
              animate={{ x: 0 }}
              exit={{ x: '104%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            >
              <div className="drawer-header">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span className="mono-id">
                      #{drawerItem.id} · {drawerItem.date}
                    </span>
                    <span className={catClass(drawerItem.category)}>{drawerItem.category}</span>
                  </div>
                  <h2 className="drawer-title" id="drawerTitle">
                    {drawerItem.title}
                  </h2>
                  <div className="featured-term">{drawerItem.term}</div>
                </div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <button
                    type="button"
                    className={`stage-mini-icon-btn ${savedIds.includes(drawerItem.id) ? 'bookmarked' : ''}`}
                    onClick={() => toggleSave(drawerItem.id)}
                    aria-label="收藏本期"
                    title="收藏本期"
                  >
                    <Bookmark size={15} fill={savedIds.includes(drawerItem.id) ? 'currentColor' : 'none'} />
                  </button>
                  <button className="btn btn-chip btn-sm" type="button" onClick={closeDrawer} aria-label="关闭抽屉">
                    <X size={14} />
                    <span>ESC</span>
                  </button>
                </div>
              </div>

              <div className="drawer-content">
                {drawerItem.principle && (
                  <div>
                    <div className="drawer-label">核心原理一句话</div>
                    <div className="principle-box">{drawerItem.principle}</div>
                  </div>
                )}

                {drawerItem.notes && (
                  <div>
                    <div className="drawer-label">四维短评 · UI / UX / DX / AX</div>
                    <div className="dim-grid">
                      <div className="dim-card">
                        <span className="dim-badge">
                          <Palette size={13} /> UI · 视觉层次
                        </span>
                        <p className="dim-text">{drawerItem.notes.ui || '-'}</p>
                      </div>
                      <div className="dim-card">
                        <span className="dim-badge">
                          <MousePointerClick size={13} /> UX · 交互体验
                        </span>
                        <p className="dim-text">{drawerItem.notes.ux || '-'}</p>
                      </div>
                      <div className="dim-card">
                        <span className="dim-badge">
                          <Code2 size={13} /> DX · 实现与令牌
                        </span>
                        <p className="dim-text">{drawerItem.notes.dx || '-'}</p>
                      </div>
                      <div className="dim-card">
                        <span className="dim-badge">
                          <Accessibility size={13} /> AX · 无障碍与性能
                        </span>
                        <p className="dim-text">{drawerItem.notes.ax || '-'}</p>
                      </div>
                    </div>
                  </div>
                )}

                {drawerItem.usage && (drawerItem.usage.good || drawerItem.usage.avoid) && (
                  <div>
                    <div className="drawer-label">使用边界</div>
                    <div className="dim-grid">
                      <div className="dim-card">
                        <span className="dim-badge" style={{ color: 'var(--label-mint-ink)' }}>
                          ✓ 适合场景
                        </span>
                        <p className="dim-text">{drawerItem.usage.good || '-'}</p>
                      </div>
                      <div className="dim-card">
                        <span className="dim-badge" style={{ color: '#e11d48' }}>
                          ✕ 避免滥用
                        </span>
                        <p className="dim-text">{drawerItem.usage.avoid || '-'}</p>
                      </div>
                    </div>
                  </div>
                )}

                {drawerItem.promptRecipe && (
                  <div>
                    <div className="drawer-label">AI Prompt Recipe · 直接复制给开发 AI</div>
                    <div className="prompt-box">
                      <div className="prompt-head">
                        <span className="prompt-head-meta">
                          <span>prompt-recipe.txt</span>
                          <span style={{ opacity: 0.55 }}>· {drawerItem.promptRecipe.length} chars</span>
                        </span>
                        <button
                          className={`btn btn-surface btn-sm ${copiedId === `drawer-${drawerItem.id}` ? 'btn-copied' : ''}`}
                          type="button"
                          onClick={() => copyPrompt(drawerItem.promptRecipe, `drawer-${drawerItem.id}`)}
                        >
                          {copiedId === `drawer-${drawerItem.id}` ? <Check size={13} /> : <Copy size={13} />}
                          <span>{copiedId === `drawer-${drawerItem.id}` ? '已复制 Prompt' : '一键复制 Prompt'}</span>
                        </button>
                      </div>
                      <p className="prompt-text">{drawerItem.promptRecipe}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="drawer-footer">
                <a className="btn btn-halo" href={drawerItem.demoPath} target="_blank" rel="noreferrer">
                  <span>独立窗口打开 Demo</span>
                  <ExternalLink size={14} />
                </a>
                <a className="btn btn-surface" href={`${REPO_BLOB_BASE}${drawerItem.docPath}`} target="_blank" rel="noreferrer">
                  <span>查看 GitHub Markdown 原文</span>
                  <ExternalLink size={14} />
                </a>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Global Live Toast */}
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
    </>
  );
};
