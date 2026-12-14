import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { TopicItem } from '../types';
import { SiteFooter } from './SiteFooter';

function makeTopic(id: string, title: string): TopicItem {
  return {
    id,
    date: '2026-12-14',
    title,
    term: 'Test Term',
    category: '视觉质感',
    summary: '测试摘要',
    demoPath: `issues/${id}-test/demo.html`,
    docPath: `issues/${id}-test/README.md`,
  };
}

describe('SiteFooter', () => {
  it('renders brand tagline, status, and up to 4 recent issues alongside 栏目 and 资源 columns', () => {
    const recentItems = [
      makeTopic('005', '边界微高光'),
      makeTopic('004', '多层拟真阴影'),
      makeTopic('003', '容器查询自适应'),
      makeTopic('002', '共享滑动胶囊'),
      makeTopic('001', '玻璃拟态'),
    ];

    const html = renderToStaticMarkup(
      <SiteFooter
        repoUrl="https://github.com/HeShen-1/frontend-visual-daily"
        totalIssues={5}
        recentItems={recentItems}
        onOpenDemo={() => {}}
        onSelectCategory={() => {}}
        onOpenSearch={() => {}}
      />
    );

    expect(html).toContain('每天一个前端视觉细节，可玩可复制。');
    expect(html).toContain('每日 09:00 · 已收录 5 期');
    expect(html).toContain('最新期数');
    expect(html).toContain('栏目');
    expect(html).toContain('资源');
    expect(html).toContain('#005');
    expect(html).toContain('边界微高光');
    expect(html).toContain('#004');
    expect(html).toContain('多层拟真阴影');
    expect(html).toContain('#003');
    expect(html).toContain('#002');
    expect(html).not.toContain('#001');
  });

  it('gracefully degrades without rendering an empty 最新期数 column when recentItems is empty', () => {
    const html = renderToStaticMarkup(
      <SiteFooter
        repoUrl="https://github.com/HeShen-1/frontend-visual-daily"
        totalIssues={0}
        recentItems={[]}
        onOpenDemo={() => {}}
        onSelectCategory={() => {}}
        onOpenSearch={() => {}}
      />
    );

    expect(html).toContain('每天一个前端视觉细节，可玩可复制。');
    expect(html).toContain('footer-nav-compact');
    expect(html).not.toContain('最新期数');
    expect(html).toContain('栏目');
    expect(html).toContain('资源');
  });
});
