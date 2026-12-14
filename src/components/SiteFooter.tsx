import React from 'react';
import {
  ArrowUp,
  ArrowUpRight,
  Code,
  CursorClick,
  Layout,
  ShieldCheck,
} from '@phosphor-icons/react';
import type { CategoryFilter } from '../types';
import { ShortcutKeys, useIsMac } from './TopbarDock';

interface SiteFooterProps {
  repoUrl: string;
  totalIssues: number;
  onSelectCategory: (cat: CategoryFilter) => void;
  onOpenSearch: () => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({
  repoUrl,
  totalIssues,
  onSelectCategory,
  onOpenSearch,
}) => {
  const isMac = useIsMac();

  return (
    <footer className="site-footer">
      <div className="footer-container">
        <div className="footer-grid">
          {/* Column 1: Brand & Mission */}
          <div className="footer-brand-col">
            <div className="footer-brand-head">
              <img className="footer-brand-icon" src="./brand-icon.png" alt="" width={34} height={34} />
              <div>
                <div className="footer-brand-name">Frontend Visual Daily</div>
                <div className="footer-brand-sub">前端每日视觉与体验架构画廊</div>
              </div>
            </div>
            <p className="footer-mission">
              每日 09:00 更新，围绕 UI / UX / DX / AX 拆解前端视觉质感与交互细节，沉淀可玩小样与 AI Prompt。
            </p>
            <div className="footer-status-pill">
              <span className="status-live-dot" aria-hidden="true" />
              <span>已收录 {totalIssues} 期 · 每日 09:00 (UTC+8) 准时更新</span>
            </div>
          </div>

          {/* Column 2: Categories */}
          <div className="footer-col">
            <h3 className="footer-col-title">画廊栏目</h3>
            <ul className="footer-list">
              <li>
                <button type="button" className="footer-link-btn" onClick={() => onSelectCategory('all')}>
                  全部视觉归档
                </button>
              </li>
              <li>
                <button type="button" className="footer-link-btn" onClick={() => onSelectCategory('视觉质感')}>
                  视觉质感 · Visual Craft
                </button>
              </li>
              <li>
                <button type="button" className="footer-link-btn" onClick={() => onSelectCategory('微交互与动效')}>
                  微交互与动效 · Motion
                </button>
              </li>
              <li>
                <button type="button" className="footer-link-btn" onClick={() => onSelectCategory('布局与结构')}>
                  布局与结构 · Spatial
                </button>
              </li>
              <li>
                <button type="button" className="footer-link-btn" onClick={() => onSelectCategory('B端实战')}>
                  B 端后台实战 · Enterprise
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: 4D Methodology */}
          <div className="footer-col">
            <h3 className="footer-col-title">四维评估体系</h3>
            <ul className="footer-list footer-dim-list">
              <li>
                <span className="dim-icon-box dim-icon-xs dim-ui" aria-hidden="true">
                  <Layout size={13} weight="duotone" aria-hidden="true" />
                </span>
                <span><strong>UI</strong> · 视觉层级与光影材质</span>
              </li>
              <li>
                <span className="dim-icon-box dim-icon-xs dim-ux" aria-hidden="true">
                  <CursorClick size={13} weight="duotone" aria-hidden="true" />
                </span>
                <span><strong>UX</strong> · 状态闭环与防呆反馈</span>
              </li>
              <li>
                <span className="dim-icon-box dim-icon-xs dim-dx" aria-hidden="true">
                  <Code size={13} weight="duotone" aria-hidden="true" />
                </span>
                <span><strong>DX</strong> · Design Tokens 与可维护性</span>
              </li>
              <li>
                <span className="dim-icon-box dim-icon-xs dim-ax" aria-hidden="true">
                  <ShieldCheck size={13} weight="duotone" aria-hidden="true" />
                </span>
                <span><strong>AX</strong> · WCAG 无障碍与键盘可达</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Resources & Shortcuts */}
          <div className="footer-col">
            <h3 className="footer-col-title">开源与快捷导航</h3>
            <ul className="footer-list">
              <li>
                <a className="footer-ext-link" href={repoUrl} target="_blank" rel="noreferrer">
                  <span>GitHub 开源仓库</span>
                  <ArrowUpRight size={13} />
                </a>
              </li>
              <li>
                <a className="footer-ext-link" href={`${repoUrl}/blob/main/DESIGN.md`} target="_blank" rel="noreferrer">
                  <span>Sketch DESIGN.md 视觉规范</span>
                  <ArrowUpRight size={13} />
                </a>
              </li>
              <li>
                <a className="footer-ext-link" href="./topics.json" target="_blank" rel="noreferrer">
                  <span>topics.json 结构化索引</span>
                  <ArrowUpRight size={13} />
                </a>
              </li>
              <li style={{ paddingTop: 4 }}>
                <button type="button" className="footer-search-trigger" onClick={onOpenSearch}>
                  <span>快速检索</span>
                  <ShortcutKeys isMac={isMac} />
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Colophon Bar */}
        <div className="footer-bottom">
          <div className="footer-copy">
            © {new Date().getFullYear()} Frontend Visual Daily · Curated Frontend Experience &amp; Design System Archive
          </div>
          <div className="footer-bottom-right">
            <div className="footer-stack-badges">
              <span className="stack-badge">Sketch Design Tokens</span>
              <span className="stack-badge">React 19</span>
              <span className="stack-badge">Framer Motion</span>
              <span className="stack-badge">Radix UI</span>
            </div>
            <button
              type="button"
              className="back-top-btn"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="平滑回到页面顶部"
            >
              <ArrowUp size={13} weight="bold" />
              <span>回到顶部</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
