import React, { useMemo, useState } from 'react';
import {
  CaretDown,
  CaretUp,
  Check,
  Code,
  Copy,
  CursorClick,
  Layout,
  ShieldCheck,
  Warning,
} from '@phosphor-icons/react';
import type { TopicNotes } from '../types';
import {
  parseDimensionStructured,
  parsePrinciple,
  parseUsageTags,
  tokenizeInlineCode,
} from '../utils/topicFormatters';

export interface DimensionConfig {
  key: keyof TopicNotes;
  code: 'UI' | 'UX' | 'DX' | 'AX';
  label: string;
  tone: 'ui' | 'ux' | 'dx' | 'ax';
  Icon: React.ComponentType<{ size?: number; weight?: 'duotone' | 'regular' | 'bold'; 'aria-hidden'?: boolean }>;
}

export const DIMENSIONS: DimensionConfig[] = [
  { key: 'ui', code: 'UI', label: '视觉层次', tone: 'ui', Icon: Layout },
  { key: 'ux', code: 'UX', label: '交互体验', tone: 'ux', Icon: CursorClick },
  { key: 'dx', code: 'DX', label: '工程实现', tone: 'dx', Icon: Code },
  { key: 'ax', code: 'AX', label: '无障碍与性能', tone: 'ax', Icon: ShieldCheck },
];

export const InlineFormattedText: React.FC<{ text: string }> = ({ text }) => {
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

export const PromptHighlightedText: React.FC<{ text: string }> = ({ text }) => {
  const tokens = useMemo(() => tokenizeInlineCode(text), [text]);
  return (
    <>
      {tokens.map((tok, idx) =>
        tok.type === 'code' ? (
          <span key={idx} className="prompt-hl">
            {tok.value}
          </span>
        ) : (
          <React.Fragment key={idx}>{tok.value}</React.Fragment>
        )
      )}
    </>
  );
};

export const FormulaRecipeCard: React.FC<{
  principle: string;
  compact?: boolean;
}> = ({ principle, compact = false }) => {
  const parsed = useMemo(() => parsePrinciple(principle), [principle]);

  return (
    <div className={`formula-box ${compact ? 'is-compact' : ''}`}>
      {parsed.kind === 'formula' ? (
        <div className="formula-chain" role="list" aria-label="核心配方构成要素">
          {parsed.subject && (
            <>
              <span className="f-target" role="listitem">
                {parsed.subject}
              </span>
              <span className="f-op" aria-hidden="true">
                =
              </span>
            </>
          )}
          {parsed.chips.map((chip, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && (
                <span className="f-op" aria-hidden="true">
                  +
                </span>
              )}
              <span className="f-step" role="listitem">
                <InlineFormattedText text={chip.main} />
                {chip.sub && <code className="inline-code">{chip.sub}</code>}
              </span>
            </React.Fragment>
          ))}
        </div>
      ) : (
        <p className="formula-prose">
          <strong className="dim-headline-inline">
            <InlineFormattedText text={parsed.lead} />
          </strong>
          {parsed.rest && (
            <span>
              {parsed.separator}
              <InlineFormattedText text={parsed.rest} />
            </span>
          )}
        </p>
      )}

      {parsed.caveat && (
        <div className="pitfall-bar">
          <span className="warn-pill">
            <Warning size={13} weight="duotone" aria-hidden="true" />
            <span>核心避坑</span>
          </span>
          <span className="pitfall-text">
            <InlineFormattedText text={parsed.caveat} />
          </span>
        </div>
      )}
    </div>
  );
};

export const UsageBoundariesBox: React.FC<{
  good?: string;
  avoid?: string;
  compact?: boolean;
}> = ({ good, avoid, compact = false }) => {
  const goodTags = useMemo(() => parseUsageTags(good), [good]);
  const avoidTags = useMemo(() => parseUsageTags(avoid), [avoid]);

  if (goodTags.length === 0 && avoidTags.length === 0) return null;

  return (
    <div className={`usage-block ${compact ? 'is-compact' : ''}`}>
      {goodTags.length > 0 && (
        <div className="usage-line">
          <span className="status-head-pill head-good">
            <span aria-hidden="true">✓</span>
            <span>适合场景</span>
          </span>
          <div className="pill-stream" role="list" aria-label="适合场景">
            {goodTags.map((tag, idx) => (
              <span key={idx} className="scene-pill scene-good" role="listitem">
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {avoidTags.length > 0 && (
        <div className="usage-line">
          <span className="status-head-pill head-avoid">
            <span aria-hidden="true">✕</span>
            <span>避免滥用</span>
          </span>
          <div className="pill-stream" role="list" aria-label="避免滥用">
            {avoidTags.map((tag, idx) => (
              <span key={idx} className="scene-pill scene-avoid" role="listitem">
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const PromptRecipeCard: React.FC<{
  prompt: string;
  copied: boolean;
  onCopy: () => void;
  controlsId: string;
  compact?: boolean;
}> = ({ prompt, copied, onCopy, controlsId, compact = false }) => {
  const [expanded, setExpanded] = useState(false);

  const handleBodyClick = () => {
    const selection = window.getSelection?.()?.toString();
    if (selection && selection.length > 0) return;
    setExpanded((prev) => !prev);
  };

  return (
    <div className={`prompt-card ${expanded ? 'is-expanded' : ''} ${compact ? 'is-compact' : ''}`}>
      <div className="prompt-bar">
        <div className="prompt-meta">
          <span className="dark-pill">prompt.md</span>
          <span className="dark-pill ready">
            <span className="ready-dot" aria-hidden="true" />
            <span>Ready to paste</span>
          </span>
        </div>

        <div className="prompt-actions">
          <button
            type="button"
            className="btn-expand"
            aria-expanded={expanded}
            aria-controls={controlsId}
            onClick={() => setExpanded((prev) => !prev)}
          >
            <span>{expanded ? '收起全文' : '展开全文'}</span>
            {expanded ? (
              <CaretUp size={12} weight="bold" aria-hidden="true" />
            ) : (
              <CaretDown size={12} weight="bold" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            className={`btn-copy-dark ${copied ? 'is-copied' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onCopy();
            }}
          >
            {copied ? (
              <Check size={12} weight="bold" aria-hidden="true" />
            ) : (
              <Copy size={12} weight="duotone" aria-hidden="true" />
            )}
            <span>{copied ? '已复制' : '复制 Prompt'}</span>
          </button>
        </div>
      </div>

      <div
        id={controlsId}
        className={`prompt-body-wrap ${expanded ? 'is-expanded' : 'is-collapsed'}`}
        onClick={handleBodyClick}
        title={expanded ? '点击收起预览' : '点击展开完整 Prompt'}
      >
        <p className="prompt-body-text">
          <PromptHighlightedText text={prompt} />
        </p>
      </div>

      {!expanded && (
        <button
          type="button"
          className="prompt-expand-hint"
          onClick={() => setExpanded(true)}
          aria-expanded={false}
          aria-controls={controlsId}
        >
          <span>点击展开查看完整 {prompt.length} 字 AI 指令</span>
          <CaretDown size={12} weight="bold" aria-hidden="true" />
        </button>
      )}
    </div>
  );
};

export const DimensionStructuredBody: React.FC<{ text?: string }> = ({ text }) => {
  const { headline, points } = useMemo(() => parseDimensionStructured(text), [text]);

  return (
    <>
      <div className="dim-headline">
        <InlineFormattedText text={headline} />
      </div>
      {points.length > 0 && (
        <ul className="dim-points">
          {points.map((pt, idx) => (
            <li key={idx}>
              <InlineFormattedText text={pt} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
};
