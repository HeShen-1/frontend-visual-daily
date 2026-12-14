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
} from '@phosphor-icons/react';
import type { TopicItem, ViewportMode } from '../types';
import type { ThemeMode } from '../hooks/useTheme';
import { useIframeAutoHeight } from '../hooks/useIframeAutoHeight';
import { CategoryBadge } from './CategoryBadge';
import { DemoDetailDocs } from './DemoDetailDocs';

const VIEWPORT_OPTIONS = [
  { key: 'desktop', Icon: Monitor, title: '桌面全宽 (100%)' },
  { key: 'tablet', Icon: DeviceTablet, title: '平板视口 (768px)' },
  { key: 'mobile', Icon: DeviceMobile, title: '手机视口 (390px)' },
] as const;

interface DemoSubpageProps {
  item: TopicItem;
  items: TopicItem[];
  theme: ThemeMode;
  viewport: ViewportMode;
  onChangeViewport: (viewport: ViewportMode) => void;
  saved: boolean;
  onToggleSave: (id: string) => void;
  copiedId: string | null;
  onCopyPrompt: (text: string | undefined, key: string) => void;
  onSelectDemo: (item: TopicItem) => void;
  onClose: () => void;
  repoBlobBase: string;
}

export const DemoSubpage: React.FC<DemoSubpageProps> = ({
  item,
  items,
  theme,
  viewport,
  onChangeViewport,
  saved,
  onToggleSave,
  copiedId,
  onCopyPrompt,
  onSelectDemo,
  onClose,
  repoBlobBase,
}) => {
  const [loaded, setLoaded] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const {
    iframeRef,
    frameHeight,
    syncHeight,
    scheduleSyncHeight,
    attachResizeObserver,
    resetHeight,
  } = useIframeAutoHeight({
    fallbackHeight: 486,
    resetKey: `${item.id}-${reloadKey}`,
  });

  useEffect(() => {
    setLoaded(false);
    resetHeight();
  }, [item.id, resetHeight]);

  const viewportWidth = viewport === 'desktop' ? '100%' : viewport === 'tablet' ? '768px' : '390px';
  const headCopied = copiedId === `sub-${item.id}`;

  return (
    <motion.section
      key={`subpage-${item.id}`}
      className="subpage"
      aria-label={`#${item.id} ${item.title} 详情页`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="subpage-nav">
        <div className="subpage-crumb">
          <button className="btn btn-surface btn-sm" type="button" onClick={onClose}>
            <ArrowLeft size={14} weight="bold" aria-hidden="true" />
            <span>返回画廊</span>
          </button>
          <span className="crumb-trail">
            <span>视觉画廊</span>
            <span>/</span>
            <span>{item.category}</span>
            <span>/</span>
            <span className="mono-id">#{item.id}</span>
          </span>
        </div>

        <div className="featured-controls">
          {items.length > 1 && (
            <>
              <button
                type="button"
                className="btn btn-chip btn-sm"
                onClick={() => {
                  const idx = items.findIndex((i) => i.id === item.id);
                  onSelectDemo(items[(idx + 1) % items.length]);
                }}
              >
                <ArrowLeft size={13} weight="bold" aria-hidden="true" />
                <span>上一期</span>
              </button>
              <button
                type="button"
                className="btn btn-chip btn-sm"
                onClick={() => {
                  const idx = items.findIndex((i) => i.id === item.id);
                  onSelectDemo(items[(idx - 1 + items.length) % items.length]);
                }}
              >
                <span>下一期</span>
                <ArrowRight size={13} weight="bold" aria-hidden="true" />
              </button>
            </>
          )}
          <button
            type="button"
            className={`stage-mini-icon-btn ${saved ? 'bookmarked' : ''}`}
            title={saved ? '取消收藏' : '收藏本期'}
            aria-label={saved ? '取消收藏' : '收藏本期'}
            aria-pressed={saved}
            onClick={() => onToggleSave(item.id)}
          >
            <BookmarkSimple size={14} weight={saved ? 'fill' : 'regular'} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="subpage-head">
        <div className="subpage-head-main">
          <div className="subpage-meta-row">
            <span className="mono-id">
              #{item.id} · {item.date}
            </span>
            <CategoryBadge category={item.category} />
          </div>
          <div className="subpage-title-row">
            <h1 className="subpage-title">{item.title}</h1>
            <span className="term-pill term-pill-lg">{item.term}</span>
          </div>
          <p className="subpage-summary">{item.summary}</p>
        </div>

        {item.promptRecipe && (
          <div className="hero-actions">
            <button
              className={`btn btn-halo ${headCopied ? 'btn-copied' : ''}`}
              type="button"
              onClick={() => onCopyPrompt(item.promptRecipe, `sub-${item.id}`)}
            >
              {headCopied ? (
                <Check size={15} weight="bold" aria-hidden="true" />
              ) : (
                <Copy size={15} weight="duotone" aria-hidden="true" />
              )}
              <span>{headCopied ? '已复制 AI Prompt' : '一键复制 AI Prompt'}</span>
            </button>
          </div>
        )}
      </div>

      <div className="featured-bento">
        <div className="featured-bar">
          <div className="featured-meta">
            <span className="mono-id">INTERACTIVE STAGE</span>
            <span className="featured-term">拖动参数或切换视口体验实时效果</span>
          </div>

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
                      layoutId="sub-vp-pill"
                      className="vp-pill-bg"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    />
                  )}
                  <Icon size={14} weight="regular" aria-hidden="true" />
                </button>
              ))}
            </div>

            <button
              type="button"
              className="stage-mini-icon-btn"
              title="重置并重载小样"
              aria-label="重置并重载小样"
              onClick={() => {
                setLoaded(false);
                setReloadKey((k) => k + 1);
              }}
            >
              <ArrowClockwise size={14} weight="bold" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="featured-viewport-canvas" style={{ height: frameHeight }}>
          <motion.div
            initial={false}
            className="featured-frame-shell"
            animate={{ width: viewportWidth }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            onAnimationComplete={syncHeight}
          >
            <div className={`stage-skeleton ${loaded ? 'hidden' : ''}`} aria-hidden="true">
              <div className="skel" style={{ width: '36%', height: 20, margin: '0 auto' }} />
              <div className="skel" style={{ width: '66%', height: 14, margin: '0 auto' }} />
              <div className="skel" style={{ width: '78%', height: 230, margin: '8px auto 0', borderRadius: 16 }} />
            </div>

            <iframe
              key={`sub-${item.id}-${reloadKey}`}
              ref={iframeRef}
              className={`featured-frame ${loaded ? 'loaded' : ''}`}
              src={`${item.demoPath}?embed=1&theme=${theme}`}
              title={`${item.title} 实时交互小样`}
              loading="eager"
              onLoad={() => {
                setLoaded(true);
                iframeRef.current?.contentWindow?.postMessage({ type: 'fvd-theme', theme }, '*');
                syncHeight();
                attachResizeObserver();
              }}
            />
          </motion.div>
        </div>
      </div>

      <DemoDetailDocs
        item={item}
        copied={copiedId === `subbox-${item.id}`}
        onCopyPrompt={() => onCopyPrompt(item.promptRecipe, `subbox-${item.id}`)}
        onBackToGallery={onClose}
        docUrl={`${repoBlobBase}${item.docPath}`}
      />
    </motion.section>
  );
};
