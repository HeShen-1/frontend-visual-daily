import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MagnifyingGlass } from '@phosphor-icons/react';
import type { TopicItem } from '../types';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { CategoryBadge } from './CategoryBadge';

export function matchTopicQuery(item: TopicItem, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const hay = `${item.id} ${item.title} ${item.term} ${item.category} ${item.summary} ${(item.tags || []).join(' ')}`.toLowerCase();
  return hay.includes(q);
}

interface SearchModalProps {
  open: boolean;
  items: TopicItem[];
  query: string;
  onQueryChange: (query: string) => void;
  onClose: () => void;
  onSelectItem: (item: TopicItem) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  open,
  items,
  query,
  onQueryChange,
  onClose,
  onSelectItem,
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useFocusTrap({
    active: open,
    containerRef: dialogRef,
    initialFocusRef: inputRef,
  });

  const matches = useMemo(
    () => items.filter((item) => matchTopicQuery(item, query)),
    [items, query]
  );

  useEffect(() => {
    setActiveIdx(0);
  }, [open, query]);

  useEffect(() => {
    if (!open || matches.length === 0) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIdx((i) => (i + 1) % matches.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((i) => (i - 1 + matches.length) % matches.length);
      } else if (e.key === 'Enter') {
        const target = matches[activeIdx] || matches[0];
        if (!target) return;
        const activeEl = document.activeElement;
        if (activeEl instanceof HTMLButtonElement && activeEl.getAttribute('role') !== 'option') {
          return;
        }
        e.preventDefault();
        onSelectItem(target);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, matches, activeIdx, onSelectItem]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={dialogRef}
            className="search-modal"
            role="dialog"
            aria-modal="true"
            aria-label="搜索视觉画廊"
            tabIndex={-1}
            initial={{ opacity: 0, y: -14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 440, damping: 32 }}
          >
            <div className="search-modal-head">
              <MagnifyingGlass size={18} weight="duotone" color="var(--ink-muted)" aria-hidden="true" />
              <input
                ref={inputRef}
                className="modal-input"
                type="search"
                value={query}
                onChange={(e) => {
                  onQueryChange(e.target.value);
                  setActiveIdx(0);
                }}
                placeholder="搜索期号、术语（如 Glassmorphism）、标签或分类…"
                autoComplete="off"
              />
              <button className="btn btn-chip btn-sm" type="button" onClick={onClose}>
                ESC
              </button>
            </div>

            <div className="search-results" role="listbox">
              {matches.length === 0 ? (
                <div className="search-empty">没有找到与「{query}」匹配的视觉条目</div>
              ) : (
                matches.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={idx === activeIdx}
                    className={`search-item ${idx === activeIdx ? 'active' : ''}`}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onFocus={() => setActiveIdx(idx)}
                    onClick={() => onSelectItem(item)}
                  >
                    <div className="search-item-main">
                      <div className="search-item-title">
                        <span className="mono-id">#{item.id}</span>
                        <span>{item.title}</span>
                        <span className="term-pill">{item.term}</span>
                      </div>
                      <div className="search-item-sub">{item.summary}</div>
                    </div>
                    <CategoryBadge category={item.category} />
                  </button>
                ))
              )}
            </div>

            <div className="search-modal-foot">
              <div className="search-hints">
                <span>
                  <kbd className="kbd-cap">↑</kbd> <kbd className="kbd-cap">↓</kbd> 选择
                </span>
                <span>
                  <kbd className="kbd-cap">↵</kbd> 进入 Demo 详情
                </span>
              </div>
              <span>{matches.length} 条结果</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
