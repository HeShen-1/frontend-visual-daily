import React from 'react';
import type { TopicItem } from '../types';
import {
  DIMENSIONS,
  DimensionStructuredBody,
  FormulaRecipeCard,
  PromptRecipeCard,
  UsageBoundariesBox,
} from './TopicDocShared';

interface QuickDrawerBodyProps {
  item: TopicItem;
  copied: boolean;
  onCopyPrompt: () => void;
}

export const QuickDrawerBody: React.FC<QuickDrawerBodyProps> = ({
  item,
  copied,
  onCopyPrompt,
}) => {
  return (
    <div className="drawer-content">
      {/* Module 1: Core Formula / Principle */}
      {item.principle && (
        <section className="drawer-section" aria-label="核心配方与避坑提示">
          <div className="sec-head">
            <span className="sec-label">核心配方 · 一眼看懂公式</span>
            <span className="mini-pill">阅读耗时 ~5s</span>
          </div>
          <FormulaRecipeCard principle={item.principle} compact />
        </section>
      )}

      {/* Module 2: 4D Breakdown (Single-Column Accent Rail with Unified Duotone Icons) */}
      {item.notes && (
        <section className="drawer-section" aria-label="四维短评">
          <div className="sec-head">
            <span className="sec-label">四维体验拆解 · 结论前置</span>
            <span className="mini-pill">每维 ≤ 2 条要点</span>
          </div>
          <div className="dim-rail-list">
            {DIMENSIONS.map(({ key, code, label, tone, Icon }) => (
              <div key={key} className={`dim-rail-row dim-${tone}`}>
                <div className="dim-rail-label">
                  <span className="dim-icon-box dim-icon-sm" aria-hidden="true">
                    <Icon size={15} weight="duotone" aria-hidden={true} />
                  </span>
                  <div className="dim-rail-meta">
                    <span className="dim-pill">{code}</span>
                    <span className="dim-rail-name">{label}</span>
                  </div>
                </div>
                <div className="dim-rail-body">
                  <DimensionStructuredBody text={item.notes?.[key]} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Module 3: Usage Boundaries */}
      {item.usage && (item.usage.good || item.usage.avoid) && (
        <section className="drawer-section" aria-label="使用边界">
          <div className="sec-head">
            <span className="sec-label">使用边界 · 状态胶囊速览</span>
            <span className="mini-pill">DO &amp; DON&apos;T</span>
          </div>
          <UsageBoundariesBox good={item.usage.good} avoid={item.usage.avoid} compact />
        </section>
      )}

      {/* Module 4: Collapsible AI Prompt Recipe */}
      {item.promptRecipe && (
        <section className="drawer-section" aria-label="AI Prompt Recipe">
          <div className="sec-head">
            <span className="sec-label">AI PROMPT RECIPE · 直接复制给开发 AI</span>
            <span className="mini-pill">{item.promptRecipe.length} 字 · 按需展开</span>
          </div>
          <PromptRecipeCard
            key={item.id}
            prompt={item.promptRecipe}
            copied={copied}
            onCopy={onCopyPrompt}
            controlsId={`drawer-prompt-body-${item.id}`}
            compact
          />
        </section>
      )}
    </div>
  );
};
