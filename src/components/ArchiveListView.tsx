import React from 'react';
import { ArrowRight, Check, Copy } from '@phosphor-icons/react';
import type { TopicItem } from '../types';
import { CategoryBadge } from './CategoryBadge';

interface ArchiveListViewProps {
  items: TopicItem[];
  copiedId: string | null;
  onOpenDemo: (item: TopicItem) => void;
  onOpenDrawer: (item: TopicItem) => void;
  onCopyPrompt: (text: string | undefined, key: string) => void;
}

export const ArchiveListView: React.FC<ArchiveListViewProps> = ({
  items,
  copiedId,
  onOpenDemo,
  onOpenDrawer,
  onCopyPrompt,
}) => (
  <div className="list-view">
    {items.map((item) => {
      const isCopied = copiedId === `list-${item.id}`;
      return (
        <div key={item.id} className="list-row">
          <div className="list-row-main">
            <span className="mono-id">#{item.id} · {item.date}</span>
            <CategoryBadge category={item.category} />
            <button type="button" className="list-row-title" onClick={() => onOpenDemo(item)}>
              {item.title}
            </button>
            <span className="term-pill">{item.term}</span>
          </div>
          <div className="card-actions-left">
            <button className="btn btn-chip btn-sm" type="button" onClick={() => onOpenDrawer(item)}>
              四维速览
            </button>
            {item.promptRecipe && (
              <button
                className={`btn btn-surface btn-sm ${isCopied ? 'btn-copied' : ''}`}
                type="button"
                onClick={() => onCopyPrompt(item.promptRecipe, `list-${item.id}`)}
              >
                {isCopied ? <Check size={13} weight="bold" aria-hidden="true" /> : <Copy size={13} weight="duotone" aria-hidden="true" />}
                <span>{isCopied ? '已复制' : 'Prompt'}</span>
              </button>
            )}
            <button className="btn btn-surface btn-sm" type="button" onClick={() => onOpenDemo(item)}>
              <span>Demo</span>
              <ArrowRight size={13} weight="bold" aria-hidden="true" />
            </button>
          </div>
        </div>
      );
    })}
  </div>
);
