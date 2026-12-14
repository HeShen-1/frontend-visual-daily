import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowClockwise,
  ArrowLeft,
  ArrowRight,
  BookmarkSimple,
  Check,
  Copy,
  DeviceMobile,
  DeviceTablet,
  Monitor,
  Sparkle,
} from '@phosphor-icons/react';
import type { TopicItem, ViewportMode } from '../types';
import type { ThemeMode } from '../hooks/useTheme';
import { useIframeAutoHeight } from '../hooks/useIframeAutoHeight';
import { CategoryBadge } from './CategoryBadge';

const VIEWPORT_OPTIONS = [
  { key: 'desktop', Icon: Monitor, title: '桌面全宽 (100%)' },
  { key: 'tablet', Icon: DeviceTablet, title: '平板视口 (768px)' },
  { key: 'mobile', Icon: DeviceMobile, title: '手机视口 (390px)' },
] as const;

interface HeroStageProps {
  heroRef: React.RefObject<HTMLElement | null>;
  items: TopicItem[];
  featuredItem: TopicItem | null;
  loading: boolean;
  theme: ThemeMode;
  viewport: ViewportMode;
  onChangeViewport: (viewport: ViewportMode) => void;
  onSelectFeaturedId: (id: string) => void;
  saved: boolean;
  onToggleSave: (id: string) => void;
  copiedId: string | null;
  onCopyPrompt: (text: string | undefined, key: string) => void;
  onOpenDemo: (item: TopicItem) => void;
  onOpenDrawer: (item: TopicItem) => void;
}

export const HeroStage: React.FC<HeroStageProps> = ({
  heroRef,
  items,
  featuredItem,
  loading,
  theme,
  viewport,
  onChangeViewport,
  onSelectFeaturedId,
  saved,
  onToggleSave,
  copiedId,
  onCopyPrompt,
  onOpenDemo,
  onOpenDrawer,
}) => {
  const [stageLoaded, setStageLoaded] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const {
    iframeRef,
    frameHeight,
    syncHeight,
    scheduleSyncHeight,
    attachResizeObserver,
  } = useIframeAutoHeight({
    fallbackHeight: 486,
    resetKey: `${featuredItem?.id ?? 'none'}-${reloadKey}`,
  });

  useEffect(() => {
    setStageLoaded(false);
  }, [featuredItem?.id]);

  const viewportWidth = viewport === 'desktop' ? '100%' : viewport === 'tablet' ? '768px' : '390px';
  const heroCopied = featuredItem ? copiedId === `hero-${featuredItem.id}` : false;

  return (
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
          <p className="hero-sub">交互小样、四维拆解与 AI Prompt，点开即玩，复制即用。</p>
        </div>

        {featuredItem && (
          <div className="hero-actions">
            <button className="btn btn-halo" type="button" onClick={() => onOpenDemo(featuredItem)}>
              <span>进入本期 Demo</span>
              <ArrowRight size={15} weight="bold" aria-hidden="true" />
            </button>
            {featuredItem.promptRecipe && (
              <button
                className={`btn btn-surface ${heroCopied ? 'btn-copied' : ''}`}
                type="button"
                onClick={() => onCopyPrompt(featuredItem.promptRecipe, `hero-${featuredItem.id}`)}
              >
                {heroCopied ? (
                  <Check size={15} weight="bold" aria-hidden="true" />
                ) : (
                  <Copy size={15} weight="duotone" aria-hidden="true" />
                )}
                <span>{heroCopied ? '已复制 Prompt' : '复制本期 AI Prompt'}</span>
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
                <CategoryBadge category={featuredItem.category} />
                <span className="featured-title">{featuredItem.title}</span>
                <span className="term-pill">{featuredItem.term}</span>
                <span className="featured-summary">{featuredItem.summary}</span>
              </>
            ) : (
              <span className="skel" style={{ width: 200, height: 18, display: 'inline-block' }} />
            )}
          </div>

          {featuredItem && (
            <div className="featured-controls">
              <div className="vp-tray" role="group" aria-label="切换预览视口宽度">
                {VIEWPORT_OPTIONS.map(({ key, Icon, title }) => (
                  <button
                    key={key}
                    type="button"
                    className={`vp-btn ${viewport === key ? 'active' : ''}`}
                    title={title}
                    aria-label={title}
                    onClick={() => {
                      onChangeViewport(key);
                      scheduleSyncHeight(280);
                    }}
                  >
                    {viewport === key && (
                      <motion.span
                        layoutId="vp-pill"
                        className="vp-pill-bg"
                        transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      />
                    )}
                    <Icon size={14} weight="regular" aria-hidden="true" />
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
                      onSelectFeaturedId(next.id);
                    }}
                  >
                    <ArrowLeft size={14} weight="bold" aria-hidden="true" />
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
                      onSelectFeaturedId(prev.id);
                    }}
                  >
                    <ArrowRight size={14} weight="bold" aria-hidden="true" />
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
                  setReloadKey((k) => k + 1);
                }}
              >
                <ArrowClockwise size={14} weight="bold" aria-hidden="true" />
              </button>

              <button
                type="button"
                className={`stage-mini-icon-btn ${saved ? 'bookmarked' : ''}`}
                title={saved ? '取消收藏' : '收藏本期'}
                aria-label={saved ? '取消收藏' : '收藏本期'}
                aria-pressed={saved}
                onClick={() => onToggleSave(featuredItem.id)}
              >
                <BookmarkSimple size={14} weight={saved ? 'fill' : 'regular'} aria-hidden="true" />
              </button>

              <button className="btn btn-surface btn-sm" type="button" onClick={() => onOpenDrawer(featuredItem)}>
                <Sparkle size={14} weight="duotone" aria-hidden="true" />
                <span>四维速览</span>
              </button>
            </div>
          )}
        </div>

        <div className="featured-viewport-canvas" style={{ height: frameHeight }}>
          <motion.div
            initial={false}
            className="featured-frame-shell"
            animate={{ width: viewportWidth }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            onAnimationComplete={syncHeight}
          >
            <div className={`stage-skeleton ${stageLoaded && !loading ? 'hidden' : ''}`} aria-hidden="true">
              <div className="skel" style={{ width: '36%', height: 20, margin: '0 auto' }} />
              <div className="skel" style={{ width: '66%', height: 14, margin: '0 auto' }} />
              <div className="skel" style={{ width: '78%', height: 230, margin: '8px auto 0', borderRadius: 16 }} />
            </div>

            {featuredItem && (
              <iframe
                key={`${featuredItem.id}-${reloadKey}`}
                ref={iframeRef}
                className={`featured-frame ${stageLoaded ? 'loaded' : ''}`}
                src={`${featuredItem.demoPath}?embed=1&theme=${theme}`}
                title="精选视觉小样实时交互预览"
                loading="eager"
                onLoad={() => {
                  setStageLoaded(true);
                  iframeRef.current?.contentWindow?.postMessage({ type: 'fvd-theme', theme }, '*');
                  syncHeight();
                  attachResizeObserver();
                }}
              />
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
};
