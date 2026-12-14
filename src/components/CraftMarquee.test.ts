import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { TopicItem, TopicsPayload } from '../types';
import { buildMarqueeConcepts } from './CraftMarquee';
import { matchTopicQuery } from './SearchModal';

describe('buildMarqueeConcepts & SearchModal matching', () => {
  const topicsPath = fileURLToPath(new URL('../../topics.json', import.meta.url));
  const payload = JSON.parse(fs.readFileSync(topicsPath, 'utf8')) as TopicsPayload;

  it('returns an empty list when no topics are provided', () => {
    expect(buildMarqueeConcepts([])).toEqual([]);
  });

  it('builds deduplicated concepts from real topics.json and guarantees 100% search hit rate', () => {
    const items = payload.items.slice().reverse();
    const concepts = buildMarqueeConcepts(items);

    expect(concepts.length).toBeGreaterThanOrEqual(items.length);

    const normalizedQueries = concepts.map((c) => c.query.trim().toLowerCase());
    expect(new Set(normalizedQueries).size).toBe(normalizedQueries.length);

    for (const concept of concepts) {
      const hits = items.filter((item) => matchTopicQuery(item, concept.query));
      expect(
        hits.length,
        `marquee concept "${concept.term}" (query: "${concept.query}") must match at least 1 issue`
      ).toBeGreaterThanOrEqual(1);
    }
  });

  it('deduplicates duplicate tags across items case-insensitively', () => {
    const sample: TopicItem[] = [
      {
        id: '001',
        date: '2026-12-11',
        title: '玻璃拟态',
        term: 'Glassmorphism',
        category: '视觉质感',
        summary: '测试',
        tags: ['glassmorphism', 'Blur'],
        demoPath: 'issues/001-glassmorphism/demo.html',
        docPath: 'issues/001-glassmorphism/README.md',
      },
      {
        id: '002',
        date: '2026-12-12',
        title: '模糊层',
        term: 'Backdrop',
        category: '视觉质感',
        summary: '测试二',
        tags: ['blur', 'Depth'],
        demoPath: 'issues/002-sliding-pill/demo.html',
        docPath: 'issues/002-sliding-pill/README.md',
      },
    ];

    const concepts = buildMarqueeConcepts(sample);
    expect(concepts.map((c) => c.query)).toEqual(['Glassmorphism', 'Backdrop', 'blur', 'Depth']);
  });
});
