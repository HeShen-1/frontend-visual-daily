import React from 'react';
import type { CategoryFilter } from '../types';

export const CATEGORIES: { key: CategoryFilter; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: '视觉质感', label: '视觉质感' },
  { key: '微交互与动效', label: '微交互与动效' },
  { key: '布局与结构', label: '布局与结构' },
  { key: 'B端实战', label: 'B端实战' },
  { key: 'saved', label: '收藏' },
];

export function catClass(cat: string): string {
  if (cat === '视觉质感') return 'cat-pill cat-visual';
  if (cat === '微交互与动效') return 'cat-pill cat-motion';
  if (cat === '布局与结构') return 'cat-pill cat-layout';
  return 'cat-pill cat-b2b';
}

export const CategoryBadge: React.FC<{ category: string }> = ({ category }) => (
  <span className={catClass(category)}>
    <span className="cat-dot" aria-hidden="true" />
    <span>{category}</span>
  </span>
);
