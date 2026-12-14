import React from 'react';
import { ArrowLeft, ArrowSquareOut } from '@phosphor-icons/react';
import type { TopicItem } from '../types';
import {
  DIMENSIONS,
  DimensionStructuredBody,
  FormulaRecipeCard,
  PromptRecipeCard,
  UsageBoundariesBox,
} from './TopicDocShared';

interface DemoDetailDocsProps {
  item: TopicItem;
  copied: boolean;
  onCopyPrompt: () => void;
  onBackToGallery: () => void;
  docUrl: string;
}

export const DemoDetailDocs: React.FC<DemoDetailDocsProps> = ({
  item,
  copied,
  onCopyPrompt,
  onBackToGallery,
  docUrl,
}) => {
  return (
    <div className="subpage-docs">
      {/* Left Card: Core Formula + 2x2 4D Colored Duotone Cards */}
      <div className="subpage-panel">
        {item.principle && (
          <section aria-label="核心配方与避坑提示">
            <div className="sec-head">
              <span className="sec-label">核心配方 · 一眼看懂公式</span>
              <span className="mini-pill">阅读耗时 ~5s</span>
            </div>
            <FormulaRecipeCard principle={item.principle} />
          </section>
        )}

        {item.notes && (
          <section className="subpage-dims-section" aria-label="四维体验拆解">
            <div className="sec-head">
              <span className="sec-label">四维体验拆解 · 结论前置</span>
              <span className="mini-pill">每维 ≤ 2 条要点</span>
            </div>

            <div className="subpage-dims-grid">
              {DIMENSIONS.map(({ key, code, label, tone, Icon }) => (
                <article key={key} className={`dim-card dim-${tone}`}>
                  <div className="dim-top">
                    <span className="dim-icon-box" aria-hidden="true">
                      <Icon size={16} weight="duotone" aria-hidden={true} />
                    </span>
                    <span className="dim-pill">
                      {code} · {label}
                    </span>
                  </div>
                  <DimensionStructuredBody text={item.notes?.[key]} />
                </article>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Right Card: DO & DON'T Status Capsules + Collapsible AI Prompt + Pinned Footer */}
      <div className="subpage-panel">
        {item.usage && (item.usage.good || item.usage.avoid) && (
          <section aria-label="使用边界">
            <div className="sec-head">
              <span className="sec-label">使用边界 · 状态胶囊速览</span>
              <span className="mini-pill">DO &amp; DON&apos;T</span>
            </div>
            <UsageBoundariesBox good={item.usage.good} avoid={item.usage.avoid} />
          </section>
        )}

        {item.promptRecipe && (
          <section className="subpage-prompt-section" aria-label="AI Prompt Recipe">
            <div className="sec-head">
              <span className="sec-label">AI PROMPT RECIPE · 默认折叠减压</span>
              <span className="mini-pill">{item.promptRecipe.length} 字 · 按需展开</span>
            </div>
            <PromptRecipeCard
              key={item.id}
              prompt={item.promptRecipe}
              copied={copied}
              onCopy={onCopyPrompt}
              controlsId={`subpage-prompt-body-${item.id}`}
            />
          </section>
        )}

        <div className="subpage-panel-footer">
          <button className="btn btn-chip btn-sm" type="button" onClick={onBackToGallery}>
            <ArrowLeft size={13} weight="bold" aria-hidden="true" />
            <span>返回画廊列表</span>
          </button>
          <a className="btn btn-surface btn-sm" href={docUrl} target="_blank" rel="noreferrer">
            <span>查看 GitHub Markdown 原文</span>
            <ArrowSquareOut size={13} weight="regular" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
};
