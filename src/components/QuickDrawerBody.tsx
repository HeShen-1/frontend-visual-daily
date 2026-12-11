import React, { useMemo, useState } from 'react';
import { AlertTriangle, Check, ChevronDown, ChevronUp, Copy } from 'lucide-react';
import type { TopicItem, TopicNotes } from '../types';
import {
  parseDimensionNote,
  parsePrinciple,
  parseUsageTags,
  tokenizeInlineCode,
} from '../utils/topicFormatters';

const InlineFormattedText: React.FC<{ text: string }> = ({ text }) => {
  const tokens = useMemo(() => tokenizeInlineCode(text), [text]);
  return (
    <>
      {tokens.map((tok, idx) =>
        tok.type === 'code' ? (
          <code key={idx} className="inline-code">
            {tok.value}
          </code>
        ) : (
          <React.Fragment key={idx}>{tok.value}</React.Fragment>
        )
      )}
    </>
  );
};

interface DimensionMeta {
  key: keyof TopicNotes;
  code: string;
  name: string;
  toneClass: string;
}

const DIMENSIONS: DimensionMeta[] = [
  { key: 'ui', code: 'UI', name: '视觉层次', toneClass: 'dim-rail-ui' },
  { key: 'ux', code: 'UX', name: '交互体验', toneClass: 'dim-rail-ux' },
  { key: 'dx', code: 'DX', name: '实现与令牌', toneClass: 'dim-rail-dx' },
  { key: 'ax', code: 'AX', name: '无障碍与性能', toneClass: 'dim-rail-ax' },
];

const DimensionNoteBody: React.FC<{ text: string }> = ({ text }) => {
  const parsed = useMemo(() => parseDimensionNote(text), [text]);

  if (parsed.kind === 'bullets') {
    return (
      <ul className="dim-bullet-list">
        {parsed.items.map((point, idx) => (
          <li key={idx} className="dim-bullet-item">
            <InlineFormattedText text={point} />
          </li>
        ))}
      </ul>
    );
  }

  if (parsed.kind === 'markdown') {
    return (
      <p className="dim-rail-prose">
        {parsed.segments.map((seg, idx) =>
          seg.bold ? (
            <strong key={idx} className="dim-lead">
              <InlineFormattedText text={seg.text} />
            </strong>
          ) : (
            <span key={idx} className="dim-muted">
              <InlineFormattedText text={seg.text} />
            </span>
          )
        )}
      </p>
    );
  }

  return (
    <p className="dim-rail-prose">
      <strong className="dim-lead">
        <InlineFormattedText text={parsed.lead} />
      </strong>
      {parsed.rest && (
        <span className="dim-muted">
          {parsed.separator}
          <InlineFormattedText text={parsed.rest} />
        </span>
      )}
    </p>
  );
};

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
  const [promptExpanded, setPromptExpanded] = useState(false);

  const parsedPrinciple = useMemo(
    () => (item.principle ? parsePrinciple(item.principle) : null),
    [item.principle]
  );

  const goodTags = useMemo(() => parseUsageTags(item.usage?.good), [item.usage?.good]);
  const avoidTags = useMemo(() => parseUsageTags(item.usage?.avoid), [item.usage?.avoid]);

  const handlePromptBodyClick = () => {
    const selection = window.getSelection?.()?.toString();
    if (selection && selection.length > 0) return;
    setPromptExpanded((prev) => !prev);
  };

  return (
    <div className="drawer-content">
      {/* Module 1: Core Formula / Principle */}
      {parsedPrinciple && (
        <section className="drawer-section" aria-label="核心配方与避坑提示">
          <div className="drawer-label-row">
            <span className="drawer-label">
              {parsedPrinciple.kind === 'formula' ? '核心配方' : '核心原理'}
            </span>
            {parsedPrinciple.kind === 'formula' && parsedPrinciple.subject && (
              <span className="drawer-label-sub">· {parsedPrinciple.subject}</span>
            )}
          </div>

          <div className="drawer-recipe-card">
            {parsedPrinciple.kind === 'formula' ? (
              <div className="recipe-chain" role="list" aria-label="配方构成要素">
                {parsedPrinciple.chips.map((chip, idx) => (
                  <React.Fragment key={idx}>
                    {idx > 0 && (
                      <span className="recipe-plus" aria-hidden="true">
                        +
                      </span>
                    )}
                    <span className="recipe-chip" role="listitem">
                      <span className="recipe-chip-main">{chip.main}</span>
                      {chip.sub && <span className="recipe-chip-sub">{chip.sub}</span>}
                    </span>
                  </React.Fragment>
                ))}
              </div>
            ) : (
              <p className="recipe-prose">
                <strong className="dim-lead">
                  <InlineFormattedText text={parsedPrinciple.lead} />
                </strong>
                {parsedPrinciple.rest && (
                  <span className="dim-muted">
                    {parsedPrinciple.separator}
                    <InlineFormattedText text={parsedPrinciple.rest} />
                  </span>
                )}
              </p>
            )}

            {parsedPrinciple.caveat && (
              <div className="recipe-caveat">
                <span className="recipe-caveat-badge">
                  <AlertTriangle size={12} strokeWidth={2.2} aria-hidden="true" />
                  <span>避坑</span>
                </span>
                <span className="recipe-caveat-text">
                  <InlineFormattedText text={parsedPrinciple.caveat} />
                </span>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Module 2: 4D Breakdown (Single-Column Accent Rail) */}
      {item.notes && (
        <section className="drawer-section" aria-label="四维短评">
          <div className="drawer-label">四维短评 · UI / UX / DX / AX</div>
          <div className="dim-rail-list">
            {DIMENSIONS.map(({ key, code, name, toneClass }) => {
              const value = item.notes?.[key];
              return (
                <div key={key} className={`dim-rail-row ${toneClass}`}>
                  <div className="dim-rail-label">
                    <span className="dim-rail-code">{code}</span>
                    <span className="dim-rail-name">{name}</span>
                  </div>
                  <div className="dim-rail-body">
                    <DimensionNoteBody text={value || '-'} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Module 3: Usage Boundaries (Borderless Red/Green Pill Flow) */}
      {(goodTags.length > 0 || avoidTags.length > 0) && (
        <section className="drawer-section" aria-label="使用边界">
          <div className="drawer-label">使用边界 · DO &amp; DON&apos;T</div>
          <div className="usage-stream">
            {goodTags.length > 0 && (
              <div className="usage-row usage-row-good">
                <div className="usage-row-label">
                  <span className="usage-mark" aria-hidden="true">
                    ✓
                  </span>
                  <span>适合场景</span>
                </div>
                <div className="usage-pill-group">
                  {goodTags.map((tag, idx) => (
                    <span key={idx} className="usage-pill usage-pill-good">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {avoidTags.length > 0 && (
              <div className="usage-row usage-row-avoid">
                <div className="usage-row-label">
                  <span className="usage-mark" aria-hidden="true">
                    ✕
                  </span>
                  <span>避免滥用</span>
                </div>
                <div className="usage-pill-group">
                  {avoidTags.map((tag, idx) => (
                    <span key={idx} className="usage-pill usage-pill-avoid">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Module 4: Collapsible AI Prompt Recipe */}
      {item.promptRecipe && (
        <section className="drawer-section" aria-label="AI Prompt Recipe">
          <div className="drawer-label">AI PROMPT RECIPE · 直接复制给开发 AI</div>
          <div className={`drawer-prompt-card ${promptExpanded ? 'is-expanded' : ''}`}>
            <div className="drawer-prompt-head">
              <span className="prompt-head-meta">
                <span>prompt-recipe.txt</span>
                <span className="prompt-char-count">· {item.promptRecipe.length} chars</span>
              </span>

              <div className="drawer-prompt-actions">
                <button
                  type="button"
                  className="prompt-toggle-btn"
                  aria-expanded={promptExpanded}
                  aria-controls="drawer-prompt-body"
                  onClick={() => setPromptExpanded((prev) => !prev)}
                >
                  <span>{promptExpanded ? '收起' : '展开全文'}</span>
                  {promptExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                </button>
                <button
                  className={`btn btn-surface btn-sm drawer-prompt-copy ${copied ? 'btn-copied' : ''}`}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCopyPrompt();
                  }}
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copied ? '已复制 Prompt' : '一键复制 Prompt'}</span>
                </button>
              </div>
            </div>

            <div
              id="drawer-prompt-body"
              className={`drawer-prompt-body ${promptExpanded ? 'is-expanded' : 'is-collapsed'}`}
              onClick={handlePromptBodyClick}
              title={promptExpanded ? '点击收起预览' : '点击展开完整 Prompt'}
            >
              <p className="drawer-prompt-text">{item.promptRecipe}</p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
