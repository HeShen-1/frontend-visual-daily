import React, { useCallback, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { ArrowRight, BookmarkSimple, Check, Copy, List, SquaresFour } from '@phosphor-icons/react';
import type { CategoryFilter, TopicItem, ViewMode } from '../types';
import { CATEGORIES, CategoryBadge } from './CategoryBadge';
import { UpcomingIssueCard } from './SchedulePopover';

const VIEW_MODES = [
  { key: 'bento', title: 'Bento 卡片视图', Icon: SquaresFour },
  { key: 'list', title: '紧凑名录视图', Icon: List },
] as const;

export const CardThumbnail: React.FC<{
  item: TopicItem;
  saved: boolean;
  onOpen: () => void;
  onToggleSave: () => void;
}> = ({ item, saved, onOpen, onToggleSave }) => {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="thumb-box">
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
        className="thumb-trigger"
        aria-label={`进入 #${item.id} ${item.title} Demo 详情页`}
        onClick={onOpen}
      >
        <span className="thumb-overlay" aria-hidden="true">
          <span className="thumb-badge">进入 Demo 详情 →</span>
        </span>
      </button>
      <button
        type="button"
        className={`card-bookmark-fab ${saved ? 'saved' : ''}`}
        aria-label={saved ? '取消收藏' : '收藏本期'}
        aria-pressed={saved}
        title={saved ? '取消收藏' : '收藏本期'}
        onClick={onToggleSave}
      >
        <BookmarkSimple size={14} weight={saved ? 'fill' : 'regular'} aria-hidden="true" />
      </button>
    </div>
  );
};

interface ArchiveGalleryProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  items: TopicItem[];
  loading: boolean;
  error: boolean;
  category: CategoryFilter;
  viewMode: ViewMode;
  featuredId: string | null;
  savedIds: string[];
  copiedId: string | null;
  onSelectCategory: (cat: CategoryFilter) => void;
  onChangeViewMode: (mode: ViewMode) => void;
  onReload: () => void;
  onOpenDemo: (item: TopicItem) => void;
  onOpenDrawer: (item: TopicItem) => void;
  onOpenSearchTag: (tag: string) => void;
  onToggleSave: (id: string) => void;
  onCopyPrompt: (text: string | undefined, key: string) => void;
  onLoadToStage: (item: TopicItem, isFeatured: boolean) => void;
}

export const ArchiveGallery: React.FC<ArchiveGalleryProps> = (props) => {
  const { sectionRef, items, loading, error, category, viewMode, featuredId, savedIds, copiedId } = props;
  const [stageMinHeight, setStageMinHeight] = useState<number>(496);
  const archiveStageRef = useRef<HTMLDivElement | null>(null);

  const preserveScrollAnchor = useCallback(() => {
    const el = archiveStageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const below = Math.max(0, document.documentElement.scrollHeight - (window.scrollY + rect.bottom));
    const needed = Math.ceil(window.innerHeight - rect.top - below);
    setStageMinHeight(Math.max(496, Math.min(el.offsetHeight, needed)));
  }, []);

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

  return (
    <section ref={sectionRef} aria-label="往期画廊归档">
      <div className="archive-head">
        <div className="archive-title-group">
          <h2 className="section-title">视觉画廊归档</h2>
          {!loading && <span className="section-count">({filteredItems.length}/{items.length})</span>}
        </div>

        <div className="archive-controls">
          <div className="filters-bar" role="tablist" aria-label="按分类筛选">
            {CATEGORIES.map(({ key, label }) => {
              const active = category === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`filter-tab ${active ? 'active' : ''}`}
                  onClick={() => {
                    preserveScrollAnchor();
                    props.onSelectCategory(key);
                  }}
                >
                  {active && (
                    <motion.span
                      layoutId="cat-active-pill"
                      className="filter-active-pill"
                      transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                    />
                  )}
                  {key === 'saved' && (
                    <BookmarkSimple size={12} weight={active ? 'fill' : 'regular'} aria-hidden="true" />
                  )}
                  <span>{label}</span>
                  <span className="filter-count">{categoryCounts[key] || 0}</span>
                </button>
              );
            })}
          </div>

          <div className="vp-tray" role="group" aria-label="切换画廊视图">
            {VIEW_MODES.map(({ key, title, Icon }) => (
              <button
                key={key}
                type="button"
                className={`vp-btn ${viewMode === key ? 'active' : ''}`}
                title={title}
                aria-label={title}
                onClick={() => {
                  preserveScrollAnchor();
                  props.onChangeViewMode(key);
                }}
              >
                {viewMode === key && (
                  <motion.span
                    layoutId="view-mode-pill"
                    className="vp-pill-bg"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  />
                )}
                <Icon size={14} weight="regular" aria-hidden="true" />
              </button>
            ))}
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
            <button className="btn btn-surface btn-sm" type="button" onClick={props.onReload}>重新加载</button>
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
                props.onSelectCategory('all');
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
                  const isFeatured = featuredId === item.id;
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
                        onOpen={() => props.onOpenDemo(item)}
                        onToggleSave={() => props.onToggleSave(item.id)}
                      />
                      <div className="card-body">
                        <div className="card-meta">
                          <span className="mono-id">#{item.id} · {item.date}</span>
                          <CategoryBadge category={item.category} />
                        </div>
                        <div className="card-title-row">
                          <h3 className="card-title">
                            <button className="card-title-btn" type="button" onClick={() => props.onOpenDemo(item)}>
                              {item.title}
                            </button>
                          </h3>
                          <span className="term-pill">{item.term}</span>
                        </div>
                        <p className="card-summary">{item.summary}</p>
                        {item.tags && item.tags.length > 0 && (
                          <div className="tag-row">
                            {item.tags.slice(0, 3).map((tag) => (
                              <button key={tag} type="button" className="tag-chip" onClick={() => props.onOpenSearchTag(tag)}>
                                {tag}
                              </button>
                            ))}
                          </div>
                        )}
                        <div className="card-actions">
                          <button className="btn btn-chip card-action-btn" type="button" onClick={() => props.onOpenDrawer(item)}>
                            四维速览
                          </button>
                          {item.promptRecipe && (
                            <button
                              className={`btn btn-surface card-action-btn ${isCopied ? 'btn-copied' : ''}`}
                              type="button"
                              onClick={() => props.onCopyPrompt(item.promptRecipe, `card-${item.id}`)}
                            >
                              {isCopied ? <Check size={12} weight="bold" aria-hidden="true" /> : <Copy size={12} weight="duotone" aria-hidden="true" />}
                              <span>{isCopied ? '已复制' : 'Prompt'}</span>
                            </button>
                          )}
                          {items.length > 1 && (
                            <button
                              className={`btn btn-surface card-action-btn card-stage-btn ${isFeatured ? 'is-featured' : ''}`}
                              type="button"
                              aria-pressed={isFeatured}
                              title={isFeatured ? '当前正在顶部主展台预览，点击回到展台' : `将 #${item.id} 载入顶部主展台预览`}
                              onClick={() => props.onLoadToStage(item, isFeatured)}
                            >
                              {isFeatured && <span className="stage-active-dot" aria-hidden="true" />}
                              <span>{isFeatured ? '展台中' : '展台'}</span>
                            </button>
                          )}
                          <button className="btn btn-surface card-action-btn card-demo-btn" type="button" onClick={() => props.onOpenDemo(item)}>
                            <span>Demo</span>
                            <ArrowRight size={12} weight="bold" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
              {category === 'all' && filteredItems.length < 3 && <UpcomingIssueCard nextIssueNumber={items.length + 1} />}
            </div>
          </LayoutGroup>
        ) : (
          <div className="list-view">
            {filteredItems.map((item) => {
              const isCopied = copiedId === `list-${item.id}`;
              return (
                <div key={item.id} className="list-row">
                  <div className="list-row-main">
                    <span className="mono-id">#{item.id} · {item.date}</span>
                    <CategoryBadge category={item.category} />
                    <button type="button" className="list-row-title" onClick={() => props.onOpenDemo(item)}>
                      {item.title}
                    </button>
                    <span className="term-pill">{item.term}</span>
                  </div>
                  <div className="card-actions-left">
                    <button className="btn btn-chip btn-sm" type="button" onClick={() => props.onOpenDrawer(item)}>
                      四维速览
                    </button>
                    {item.promptRecipe && (
                      <button
                        className={`btn btn-surface btn-sm ${isCopied ? 'btn-copied' : ''}`}
                        type="button"
                        onClick={() => props.onCopyPrompt(item.promptRecipe, `list-${item.id}`)}
                      >
                        {isCopied ? <Check size={13} weight="bold" aria-hidden="true" /> : <Copy size={13} weight="duotone" aria-hidden="true" />}
                        <span>{isCopied ? '已复制' : 'Prompt'}</span>
                      </button>
                    )}
                    <button className="btn btn-surface btn-sm" type="button" onClick={() => props.onOpenDemo(item)}>
                      <span>Demo</span>
                      <ArrowRight size={13} weight="bold" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
