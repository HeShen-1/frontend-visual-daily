import React from 'react';
import {
  CubeTransparent,
  GridFour,
  Lightning,
  Palette,
  SlidersHorizontal,
  Sparkle,
  Stack,
  TextAa,
  WheelchairMotion,
} from '@phosphor-icons/react';

interface MarqueeConcept {
  term: string;
  zh: string;
  query: string;
  icon: React.ReactNode;
}

const CONCEPTS: MarqueeConcept[] = [
  { term: 'Glassmorphism', zh: '磨砂玻璃拟态', query: 'Glassmorphism', icon: <CubeTransparent size={14} weight="duotone" /> },
  { term: 'Specular Rim', zh: '1px 顶部内高光', query: 'Specular', icon: <Sparkle size={14} weight="duotone" /> },
  { term: 'Bento Grid', zh: '便当盒空间网格', query: '布局', icon: <GridFour size={14} weight="duotone" /> },
  { term: 'Spring Physics', zh: '弹簧物理阻尼', query: '动效', icon: <Lightning size={14} weight="duotone" /> },
  { term: 'Tabular Nums', zh: '等宽防抖数字', query: 'Tabular', icon: <TextAa size={14} weight="duotone" /> },
  { term: 'Design Tokens', zh: '多维语义令牌', query: '视觉质感', icon: <Palette size={14} weight="duotone" /> },
  { term: 'Skeleton Shimmer', zh: '微光骨架占位', query: '质感', icon: <Stack size={14} weight="duotone" /> },
  { term: 'Tactile Controls', zh: '精细参数滑块', query: 'backdrop-filter', icon: <SlidersHorizontal size={14} weight="duotone" /> },
  { term: 'WCAG AA Contrast', zh: '无障碍可读性', query: '浮层', icon: <WheelchairMotion size={14} weight="duotone" /> },
];

export const CraftMarquee: React.FC<{ onSelectConcept: (query: string) => void }> = ({ onSelectConcept }) => {
  const renderGroup = (suffix: string, ariaHidden?: boolean) => (
    <div className="marquee-group" aria-hidden={ariaHidden}>
      {CONCEPTS.map((c) => (
        <button
          key={`${c.term}-${suffix}`}
          type="button"
          className="marquee-pill"
          tabIndex={ariaHidden ? -1 : 0}
          onClick={() => onSelectConcept(c.query)}
        >
          <span className="marquee-icon">{c.icon}</span>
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
