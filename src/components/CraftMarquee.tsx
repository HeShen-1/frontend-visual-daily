import React, { useMemo } from 'react';
import {
  CubeTransparent,
  GridFour,
  Lightning,
  Palette,
  Sparkle,
  Table,
  Tag,
} from '@phosphor-icons/react';
import type { TopicItem } from '../types';

export interface MarqueeConcept {
  key: string;
  term: string;
  zh: string;
  query: string;
  category: string;
  kind: 'term' | 'tag';
}

const TARGET_MIN_CONCEPTS = 10;
const MAX_CONCEPTS = 18;

export function buildMarqueeConcepts(items: TopicItem[]): MarqueeConcept[] {
  const concepts: MarqueeConcept[] = [];
  const seenQueries = new Set<string>();

  const pushIfUnique = (concept: MarqueeConcept) => {
    const norm = concept.query.trim().toLowerCase();
    if (!norm || seenQueries.has(norm)) return;
    seenQueries.add(norm);
    concepts.push(concept);
  };

  for (const item of items) {
    if (concepts.length >= MAX_CONCEPTS) break;
    pushIfUnique({
      key: `term-${item.id}`,
      term: item.term,
      zh: item.title,
      query: item.term,
      category: item.category,
      kind: 'term',
    });
  }

  if (concepts.length < TARGET_MIN_CONCEPTS && items.length > 0) {
    const maxTags = items.reduce((max, item) => Math.max(max, item.tags?.length ?? 0), 0);
    for (let tagIdx = 0; tagIdx < maxTags && concepts.length < MAX_CONCEPTS; tagIdx += 1) {
      for (const item of items) {
        if (concepts.length >= MAX_CONCEPTS) break;
        const tag = item.tags?.[tagIdx]?.trim();
        if (!tag) continue;
        pushIfUnique({
          key: `tag-${item.id}-${tagIdx}`,
          term: tag,
          zh: item.title,
          query: tag,
          category: item.category,
          kind: 'tag',
        });
      }
    }
  }

  return concepts;
}

function renderCategoryIcon(category: string, kind: 'term' | 'tag'): React.ReactNode {
  if (category === '视觉质感') {
    return kind === 'term' ? (
      <CubeTransparent size={14} weight="duotone" aria-hidden="true" />
    ) : (
      <Palette size={14} weight="duotone" aria-hidden="true" />
    );
  }
  if (category === '微交互与动效') {
    return <Lightning size={14} weight="duotone" aria-hidden="true" />;
  }
  if (category === '布局与结构') {
    return <GridFour size={14} weight="duotone" aria-hidden="true" />;
  }
  if (category === 'B端实战') {
    return <Table size={14} weight="duotone" aria-hidden="true" />;
  }
  return kind === 'tag' ? (
    <Tag size={14} weight="duotone" aria-hidden="true" />
  ) : (
    <Sparkle size={14} weight="duotone" aria-hidden="true" />
  );
}

interface CraftMarqueeProps {
  items: TopicItem[];
  onSelectConcept: (query: string) => void;
}

export const CraftMarquee: React.FC<CraftMarqueeProps> = ({ items, onSelectConcept }) => {
  const concepts = useMemo(() => buildMarqueeConcepts(items), [items]);

  if (concepts.length === 0) {
    return (
      <div className="marquee-bar" aria-label="前端视觉与体验术语跑马灯">
        <div className="marquee-inner" style={{ minHeight: 46 }} />
      </div>
    );
  }

  const renderGroup = (suffix: string, ariaHidden?: boolean) => (
    <div className="marquee-group" aria-hidden={ariaHidden}>
      {concepts.map((c) => (
        <button
          key={`${c.key}-${suffix}`}
          type="button"
          className="marquee-pill"
          tabIndex={ariaHidden ? -1 : 0}
          onClick={() => onSelectConcept(c.query)}
        >
          <span className="marquee-icon">{renderCategoryIcon(c.category, c.kind)}</span>
          <span className="marquee-en">{c.term}</span>
          <span className="marquee-sep">·</span>
          <span className="marquee-zh">{c.zh}</span>
        </button>
      ))}
    </div>
  );

  return (
    <div className="marquee-bar" aria-label="前端视觉与体验术语跑马灯">
      <div className="marquee-inner">
        <div className="marquee-track">
          {renderGroup('a', false)}
          {renderGroup('b', true)}
        </div>
      </div>
    </div>
  );
};
