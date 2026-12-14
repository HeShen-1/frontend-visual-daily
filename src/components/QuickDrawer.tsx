import React, { useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ArrowSquareOut, BookmarkSimple, X } from '@phosphor-icons/react';
import type { TopicItem } from '../types';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { CategoryBadge } from './CategoryBadge';
import { QuickDrawerBody } from './QuickDrawerBody';

interface QuickDrawerProps {
  item: TopicItem | null;
  saved: boolean;
  copied: boolean;
  repoBlobBase: string;
  onClose: () => void;
  onToggleSave: (id: string) => void;
  onCopyPrompt: () => void;
  onOpenDemo: (item: TopicItem) => void;
}

export const QuickDrawer: React.FC<QuickDrawerProps> = ({
  item,
  saved,
  copied,
  repoBlobBase,
  onClose,
  onToggleSave,
  onCopyPrompt,
  onOpenDemo,
}) => {
  const drawerRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useFocusTrap({
    active: Boolean(item),
    containerRef: drawerRef,
    initialFocusRef: closeBtnRef,
  });

  return (
    <AnimatePresence>
      {item && (
        <>
          <motion.div
            className="drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
          />
          <motion.aside
            ref={drawerRef}
            className="drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawerTitle"
            tabIndex={-1}
            initial={{ x: '104%' }}
            animate={{ x: 0 }}
            exit={{ x: '104%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
          >
            <div className="drawer-header">
              <div className="drawer-header-main">
                <div className="subpage-meta-row">
                  <span className="mono-id">
                    #{item.id} · {item.date}
                  </span>
                  <CategoryBadge category={item.category} />
                </div>
                <div className="drawer-title-row">
                  <h2 className="drawer-title" id="drawerTitle">
                    {item.title}
                  </h2>
                  <span className="term-pill">{item.term}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <button
                  type="button"
                  className={`stage-mini-icon-btn ${saved ? 'bookmarked' : ''}`}
                  onClick={() => onToggleSave(item.id)}
                  aria-label={saved ? '取消收藏' : '收藏本期'}
                  aria-pressed={saved}
                  title={saved ? '取消收藏' : '收藏本期'}
                >
                  <BookmarkSimple size={15} weight={saved ? 'fill' : 'regular'} aria-hidden="true" />
                </button>
                <button
                  ref={closeBtnRef}
                  className="btn btn-chip btn-sm"
                  type="button"
                  onClick={onClose}
                  aria-label="关闭抽屉"
                >
                  <X size={14} weight="bold" aria-hidden="true" />
                  <span>ESC</span>
                </button>
              </div>
            </div>

            <QuickDrawerBody
              key={item.id}
              item={item}
              copied={copied}
              onCopyPrompt={onCopyPrompt}
            />

            <div className="drawer-footer">
              <button className="btn btn-halo" type="button" onClick={() => onOpenDemo(item)}>
                <span>进入 Demo 详情页</span>
                <ArrowRight size={14} weight="bold" aria-hidden="true" />
              </button>
              <a
                className="btn btn-surface"
                href={`${repoBlobBase}${item.docPath}`}
                target="_blank"
                rel="noreferrer"
              >
                <span>查看 GitHub Markdown 原文</span>
                <ArrowSquareOut size={14} weight="regular" aria-hidden="true" />
              </a>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
