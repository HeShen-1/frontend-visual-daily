import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { TopicsPayload } from '../types';
import {
  parseDimensionStructured,
  parsePrinciple,
  parseUsageTags,
  splitOutsideParens,
  tokenizeInlineCode,
} from './topicFormatters';

describe('splitOutsideParens', () => {
  it('splits top-level separators while preserving separators inside parentheses and backticks', () => {
    const input = 'A + B(1 + 2) + C（甲 + 乙） + `blur + saturate`';
    expect(splitOutsideParens(input, ['+']).map((s) => s.trim())).toEqual([
      'A',
      'B(1 + 2)',
      'C（甲 + 乙）',
      '`blur + saturate`',
    ]);
  });

  it('handles nested parentheses and multiple separator characters', () => {
    const input = '首句（含(嵌套;分号)）；要点一;要点二（x；y）';
    expect(splitOutsideParens(input, ['；', ';'])).toEqual([
      '首句（含(嵌套;分号)）',
      '要点一',
      '要点二（x；y）',
    ]);
  });
});

describe('parsePrinciple', () => {
  it('parses formula chain with subject, recipe chips, and caveat', () => {
    const parsed = parsePrinciple(
      '通透毛玻璃 = 半透明渐变底 + 景深 `blur + saturate` + `1px` 顶部内高光；切忌漏 `saturate()` 发灰或省 `1px` 高光边。'
    );
    expect(parsed).toEqual({
      kind: 'formula',
      subject: '通透毛玻璃',
      chips: [
        { main: '半透明渐变底' },
        { main: '景深 `blur + saturate`' },
        { main: '`1px` 顶部内高光' },
      ],
      caveat: '切忌漏 `saturate()` 发灰或省 `1px` 高光边。',
    });
  });

  it('extracts trailing parenthetical code annotations without splitting inside parens', () => {
    const parsed = parsePrinciple(
      '玻璃配方 ＝ 景深（blur + saturate） + 顶高光 (1px inset)；注意对比度（>=4.5:1; AA）'
    );
    expect(parsed).toEqual({
      kind: 'formula',
      subject: '玻璃配方',
      chips: [
        { main: '景深', sub: 'blur + saturate' },
        { main: '顶高光', sub: '1px inset' },
      ],
      caveat: '注意对比度（>=4.5:1; AA）',
    });
  });

  it('parses formula without subject or caveat', () => {
    const parsed = parsePrinciple('独立指示层 + 几何测量 + 弹簧缓动');
    expect(parsed).toEqual({
      kind: 'formula',
      subject: undefined,
      chips: [{ main: '独立指示层' }, { main: '几何测量' }, { main: '弹簧缓动' }],
      caveat: undefined,
    });
  });

  it('falls back to prose mode with clause split and caveat when no formula chain exists', () => {
    const parsed = parsePrinciple('保持信息层级清晰，减少无意义装饰；切忌纯黑浓影');
    expect(parsed).toEqual({
      kind: 'prose',
      lead: '保持信息层级清晰',
      separator: '，',
      rest: '减少无意义装饰',
      caveat: '切忌纯黑浓影',
    });
  });

  it('falls back to single-clause prose when no clause separator exists', () => {
    const parsed = parsePrinciple('极简视觉原则');
    expect(parsed).toEqual({
      kind: 'prose',
      lead: '极简视觉原则',
      separator: '',
      rest: '',
      caveat: undefined,
    });
  });
});

describe('parseDimensionStructured', () => {
  it('returns fallback placeholder for empty or undefined input', () => {
    expect(parseDimensionStructured(undefined)).toEqual({ headline: '-', points: [] });
    expect(parseDimensionStructured('   ')).toEqual({ headline: '-', points: [] });
  });

  it('parses headline and up to 2 bullet points separated by semicolons', () => {
    const parsed = parseDimensionStructured(
      '滑块与凹槽托盘拉开前后景深；微投影配 `1px` 内高光凸显实体触感；不等宽标签平滑伸缩。；超出上限的第三条'
    );
    expect(parsed).toEqual({
      headline: '滑块与凹槽托盘拉开前后景深',
      points: ['微投影配 `1px` 内高光凸显实体触感', '不等宽标签平滑伸缩'],
    });
  });

  it('does not split semicolons inside parentheses or backticks', () => {
    const parsed = parseDimensionStructured(
      '强对比度（含;注释）；正文守住 `a;b` 规范；长列表慎用'
    );
    expect(parsed).toEqual({
      headline: '强对比度（含;注释）',
      points: ['正文守住 `a;b` 规范', '长列表慎用'],
    });
  });

  it('falls back to comma/colon split and plain sentence when no semicolon is present', () => {
    expect(parseDimensionStructured('单句主旨，补充说明。')).toEqual({
      headline: '单句主旨',
      points: ['补充说明'],
    });
    expect(parseDimensionStructured('仅有一句完整结论。')).toEqual({
      headline: '仅有一句完整结论',
      points: [],
    });
  });
});

describe('parseUsageTags', () => {
  it('splits usage scenarios by Chinese enumeration comma and semicolons', () => {
    expect(parseUsageTags('吸顶导航栏、快捷命令面板；悬浮工具条（桌面;平板）。')).toEqual([
      '吸顶导航栏',
      '快捷命令面板',
      '悬浮工具条（桌面;平板）',
    ]);
  });

  it('returns empty array for empty input', () => {
    expect(parseUsageTags(undefined)).toEqual([]);
    expect(parseUsageTags('')).toEqual([]);
  });
});

describe('tokenizeInlineCode', () => {
  it('handles empty text and plain prose', () => {
    expect(tokenizeInlineCode('')).toEqual([]);
    expect(tokenizeInlineCode('纯中文描述文本')).toEqual([
      { type: 'text', value: '纯中文描述文本' },
    ]);
  });

  it('extracts backtick-wrapped snippets without keeping backticks', () => {
    expect(tokenizeInlineCode('核心配 `blur(18px)` 与 `1px` 顶高光')).toEqual([
      { type: 'text', value: '核心配 ' },
      { type: 'code', value: 'blur(18px)' },
      { type: 'text', value: ' 与 ' },
      { type: 'code', value: '1px' },
      { type: 'text', value: ' 顶高光' },
    ]);
  });

  it('recognizes CSS at-rules, ARIA attributes, CSS variables, functions, WCAG, and numeric units', () => {
    const cases: Array<{ input: string; expectedCodes: string[] }> = [
      {
        input: '微观归 @container，宏观框架归 @media，降级用 @supports',
        expectedCodes: ['@container', '@media', '@supports'],
      },
      {
        input: '配 role="tablist" 与 aria-selected="true" 导航',
        expectedCodes: ['role="tablist"', 'aria-selected="true"'],
      },
      {
        input: '固化 --shadow-sm/md/lg 令牌与 --btn-bg 变量',
        expectedCodes: ['--shadow-sm/md/lg', '--btn-bg'],
      },
      {
        input: '字号用 clamp(1.25rem, 4.8cqi, 1.75rem) 并用 color-mix() 染色',
        expectedCodes: ['clamp(1.25rem, 4.8cqi, 1.75rem)', 'color-mix()'],
      },
      {
        input: '正文严格满足 WCAG AA (>=4.5:1) 标准',
        expectedCodes: ['WCAG AA (>=4.5:1)'],
      },
      {
        input: '拆为 <340px 窄格与 >=500px 宽格，位移 8~12px 且 200% 缩放、60fps 流畅',
        expectedCodes: ['<340px', '>=500px', '8~12px', '200%', '60fps'],
      },
      {
        input: '仅开 inline-size 与 prefers-reduced-motion，联动 ResizeObserver 和 layoutId',
        expectedCodes: ['inline-size', 'prefers-reduced-motion', 'ResizeObserver', 'layoutId'],
      },
      {
        input: '叠 inset 0 1px 0 顶高光与 backdrop-filter: blur(18px) saturate(165%)',
        expectedCodes: ['inset 0 1px 0', 'backdrop-filter: blur(18px) saturate(165%)'],
      },
    ];

    for (const { input, expectedCodes } of cases) {
      const tokens = tokenizeInlineCode(input);
      const codes = tokens.filter((t) => t.type === 'code').map((t) => t.value);
      expect(codes).toEqual(expectedCodes);
      expect(tokens.map((t) => t.value).join('')).toBe(input);
    }
  });
});

describe('topics.json real data parsing regression', () => {
  const topicsPath = fileURLToPath(new URL('../../topics.json', import.meta.url));
  const payload = JSON.parse(fs.readFileSync(topicsPath, 'utf8')) as TopicsPayload;

  it('loads real topics.json with all published issues', () => {
    expect(Array.isArray(payload.items)).toBe(true);
    expect(payload.items.length).toBeGreaterThanOrEqual(4);
  });

  it('parses principle, 4D notes, usage tags, and inline code cleanly for every issue', () => {
    for (const item of payload.items) {
      // Principle regression
      expect(item.principle, `#${item.id} principle should exist`).toBeTruthy();
      const principle = parsePrinciple(item.principle!);
      expect(principle.kind, `#${item.id} should parse as formula`).toBe('formula');
      if (principle.kind === 'formula') {
        expect(principle.subject, `#${item.id} formula subject`).toBeTruthy();
        expect(principle.chips.length, `#${item.id} chips count`).toBeGreaterThanOrEqual(2);
        expect(principle.caveat, `#${item.id} caveat`).toBeTruthy();
        for (const chip of principle.chips) {
          expect(tokenizeInlineCode(chip.main).length).toBeGreaterThan(0);
        }
        expect(tokenizeInlineCode(principle.caveat!).length).toBeGreaterThan(0);
      }

      // 4D notes regression
      for (const dim of ['ui', 'ux', 'dx', 'ax'] as const) {
        const rawNote = item.notes?.[dim];
        expect(rawNote, `#${item.id} notes.${dim} should exist`).toBeTruthy();
        const structured = parseDimensionStructured(rawNote);
        expect(structured.headline, `#${item.id} notes.${dim} headline`).not.toBe('-');
        expect(structured.headline.length).toBeGreaterThan(0);
        expect(structured.points.length, `#${item.id} notes.${dim} points`).toBeGreaterThanOrEqual(1);
        expect(structured.points.length, `#${item.id} notes.${dim} points <= 2`).toBeLessThanOrEqual(2);
        expect(tokenizeInlineCode(structured.headline).length).toBeGreaterThan(0);
        for (const pt of structured.points) {
          expect(tokenizeInlineCode(pt).length).toBeGreaterThan(0);
        }
      }

      // Usage tags regression
      expect(parseUsageTags(item.usage?.good).length, `#${item.id} usage.good`).toBeGreaterThanOrEqual(2);
      expect(parseUsageTags(item.usage?.avoid).length, `#${item.id} usage.avoid`).toBeGreaterThanOrEqual(2);
    }
  });
});
