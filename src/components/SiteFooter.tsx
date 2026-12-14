import React from 'react';
import { ArrowUp, ArrowUpRight } from '@phosphor-icons/react';
import type { CategoryFilter, TopicItem } from '../types';
import { useIsMac } from './TopbarDock';

interface SiteFooterProps {
  repoUrl: string;
  totalIssues: number;
  recentItems: TopicItem[];
  onOpenDemo: (item: TopicItem) => void;
  onSelectCategory: (cat: CategoryFilter) => void;
  onOpenSearch: () => void;
}

const FOOTER_CATEGORIES: ReadonlyArray<{ label: string; value: CategoryFilter }> = [
  { label: '全部归档', value: 'all' },
  { label: '视觉质感', value: '视觉质感' },
  { label: '微交互动效', value: '微交互与动效' },
  { label: '布局结构', value: '布局与结构' },
  { label: 'B 端实战', value: 'B端实战' },
];

export const SiteFooter: React.FC<SiteFooterProps> = ({
  repoUrl,
  totalIssues,
  recentItems,
  onOpenDemo,
  onSelectCategory,
  onOpenSearch,
}) => {
  const isMac = useIsMac();
  const year = new Date().getFullYear();
  const visibleRecent = recentItems.slice(0, 4);

  return (
    <footer className="site-footer">
      <div className="footer-container">
        <div className="footer-main">
          <div className="footer-brand">
            <div className="footer-brand-head">
              <img
                className="footer-brand-icon"
                src="./brand-icon.png"
                alt=""
                width={26}
                height={26}
              />
              <span className="footer-brand-name">Frontend Visual Daily</span>
            </div>
            <p className="footer-tagline">每天一个前端视觉细节，可玩可复制。</p>
            <p className="footer-status">
              <span className="footer-status-dot" aria-hidden="true" />
              <span>每日 09:00 · 已收录 {totalIssues} 期</span>
            </p>
          </div>

          <nav
            className={visibleRecent.length > 0 ? 'footer-nav' : 'footer-nav footer-nav-compact'}
            aria-label="底栏导航"
          >
            {visibleRecent.length > 0 && (
              <div className="footer-col footer-col-recent">
                <h3 className="footer-col-title">最新期数</h3>
                <ul className="footer-list">
                  {visibleRecent.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        className="footer-link footer-recent-link"
                        onClick={() => onOpenDemo(item)}
                      >
                        <span className="footer-recent-id">#{item.id}</span>
                        <span className="footer-recent-title">{item.title}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="footer-col">
              <h3 className="footer-col-title">栏目</h3>
              <ul className="footer-list">
                {FOOTER_CATEGORIES.map((item) => (
                  <li key={item.value}>
                    <button
                      type="button"
                      className="footer-link"
                      onClick={() => onSelectCategory(item.value)}
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="footer-col">
              <h3 className="footer-col-title">资源</h3>
              <ul className="footer-list">
                <li>
                  <a
                    className="footer-link footer-ext-link"
                    href={repoUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>GitHub 仓库</span>
                    <ArrowUpRight size={12} weight="regular" className="footer-ext-icon" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    className="footer-link footer-ext-link"
                    href={`${repoUrl}/blob/main/DESIGN.md`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>DESIGN.md</span>
                    <ArrowUpRight size={12} weight="regular" className="footer-ext-icon" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    className="footer-link footer-ext-link"
                    href="./topics.json"
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>topics.json</span>
                    <ArrowUpRight size={12} weight="regular" className="footer-ext-icon" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    className="footer-link footer-search-link"
                    onClick={onOpenSearch}
                    aria-keyshortcuts={isMac ? 'Meta+K' : 'Control+K'}
                  >
                    <span>搜索</span>
                    <kbd className="footer-kbd" aria-hidden="true">
                      {isMac ? '⌘K' : 'Ctrl+K'}
                    </kbd>
                  </button>
                </li>
              </ul>
            </div>
          </nav>
        </div>

        <div className="footer-bottom">
          <p className="footer-copy">© {year} Frontend Visual Daily</p>
          <button
            type="button"
            className="back-top-btn"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <ArrowUp size={12} weight="regular" className="back-top-icon" aria-hidden="true" />
            <span>回到顶部</span>
          </button>
        </div>
      </div>
    </footer>
  );
};
