export interface InlineToken {
  type: 'text' | 'code';
  value: string;
}

export interface RecipeChip {
  main: string;
  sub?: string;
}

export type ParsedPrinciple =
  | {
      kind: 'formula';
      subject?: string;
      chips: RecipeChip[];
      caveat?: string;
    }
  | {
      kind: 'prose';
      lead: string;
      separator: string;
      rest: string;
      caveat?: string;
    };

export interface StructuredDimensionNote {
  headline: string;
  points: string[];
}

/**
 * Splits a string by any of the given single-character separators,
 * ignoring separators nested inside (), （）, or backticks.
 */
export function splitOutsideParens(text: string, separators: string[]): string[] {
  const sepSet = new Set(separators);
  const parts: string[] = [];
  let buf = '';
  let parenDepth = 0;
  let inBacktick = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '`') {
      inBacktick = !inBacktick;
      buf += ch;
      continue;
    }
    if (!inBacktick) {
      if (ch === '(' || ch === '（') {
        parenDepth++;
        buf += ch;
        continue;
      }
      if ((ch === ')' || ch === '）') && parenDepth > 0) {
        parenDepth--;
        buf += ch;
        continue;
      }
      if (parenDepth === 0 && sepSet.has(ch)) {
        parts.push(buf);
        buf = '';
        continue;
      }
    }
    buf += ch;
  }

  parts.push(buf);
  return parts;
}

function splitFirstOutsideParens(
  text: string,
  separators: string[]
): { left: string; sep: string; right: string } | null {
  const sepSet = new Set(separators);
  let parenDepth = 0;
  let inBacktick = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '`') {
      inBacktick = !inBacktick;
      continue;
    }
    if (!inBacktick) {
      if (ch === '(' || ch === '（') {
        parenDepth++;
        continue;
      }
      if ((ch === ')' || ch === '）') && parenDepth > 0) {
        parenDepth--;
        continue;
      }
      if (parenDepth === 0 && sepSet.has(ch)) {
        return {
          left: text.slice(0, i),
          sep: ch,
          right: text.slice(i + 1),
        };
      }
    }
  }
  return null;
}

function parseRecipeChip(raw: string): RecipeChip {
  const trimmed = raw.trim();
  // Match a trailing parenthetical annotation containing ASCII/code/English terms, e.g. （blur + saturate）
  const match = trimmed.match(/^(.*?)\s*[（(]([^)（）]+)[)）]\s*$/);
  if (match && match[1].trim() && /[A-Za-z0-9]/.test(match[2])) {
    return {
      main: match[1].trim(),
      sub: match[2].trim(),
    };
  }
  return { main: trimmed };
}

export function parsePrinciple(principle: string): ParsedPrinciple {
  const raw = principle.trim();
  const semiSplit = splitFirstOutsideParens(raw, ['；', ';']);
  const mainPart = (semiSplit ? semiSplit.left : raw).trim();
  const caveatPart = semiSplit ? semiSplit.right.trim() : undefined;

  const plusSegments = splitOutsideParens(mainPart, ['+'])
    .map((s) => s.trim())
    .filter(Boolean);

  if (plusSegments.length >= 2) {
    const eqSplit = splitFirstOutsideParens(mainPart, ['=', '＝']);
    const subject = eqSplit ? eqSplit.left.trim() : undefined;
    const rhs = eqSplit ? eqSplit.right.trim() : mainPart;
    const chips = splitOutsideParens(rhs, ['+'])
      .map((s) => s.trim())
      .filter(Boolean)
      .map(parseRecipeChip);

    if (chips.length >= 2) {
      return {
        kind: 'formula',
        subject: subject || undefined,
        chips,
        caveat: caveatPart || undefined,
      };
    }
  }

  const clauseSplit = splitFirstOutsideParens(mainPart, ['，', ',', '。', '：', ':']);
  if (clauseSplit && clauseSplit.left.trim() && clauseSplit.right.trim()) {
    return {
      kind: 'prose',
      lead: clauseSplit.left.trim(),
      separator: clauseSplit.sep,
      rest: clauseSplit.right.trim(),
      caveat: caveatPart || undefined,
    };
  }

  return {
    kind: 'prose',
    lead: mainPart,
    separator: '',
    rest: '',
    caveat: caveatPart || undefined,
  };
}

/**
 * Parses a 4D dimension note into a crisp headline conclusion + at most 2 concise bullet points.
 * Shared across both the Demo Detail Page (2x2 cards) and Quick Drawer (single-column accent rail).
 */
export function parseDimensionStructured(text: string | undefined): StructuredDimensionNote {
  const raw = (text || '').trim();
  if (!raw) {
    return { headline: '-', points: [] };
  }

  const semiParts = splitOutsideParens(raw, ['；', ';'])
    .map((s) => s.trim().replace(/[。．.]$/, '').trim())
    .filter(Boolean);

  if (semiParts.length >= 2) {
    return {
      headline: semiParts[0],
      points: semiParts.slice(1, 3),
    };
  }

  const commaSplit = splitFirstOutsideParens(raw, ['，', ',', '：']);
  if (commaSplit && commaSplit.left.trim() && commaSplit.right.trim()) {
    return {
      headline: commaSplit.left.trim(),
      points: [commaSplit.right.trim().replace(/[。．.]$/, '').trim()],
    };
  }

  return {
    headline: raw.replace(/[。．.]$/, '').trim(),
    points: [],
  };
}

export function parseUsageTags(text: string | undefined): string[] {
  if (!text) return [];
  return splitOutsideParens(text, ['、', '；', ';'])
    .map((item) => item.trim().replace(/[。．.]$/, '').trim())
    .filter(Boolean);
}

/**
 * Tokenizes inline code snippets, CSS at-rules/properties/functions, ARIA attributes,
 * WCAG standards, and numeric CSS thresholds without breaking Chinese punctuation.
 */
const INLINE_CODE_REGEX = new RegExp(
  [
    // 1. Explicit backticks: `...`
    '`([^`]+)`',
    // 2. CSS at-rules: @container, @media, @supports
    '(@[a-z][a-z0-9-]*)',
    // 3. HTML/ARIA attribute pairs: role="separator", aria-expanded="true"
    '(\\b(?:role|aria-[a-z-]+|data-[a-z-]+)="[^"]+")',
    // 4. CSS custom properties: --shadow-sm/md/lg, --btn-bg
    '(--[a-z][a-z0-9/-]*)',
    // 5. CSS declaration with values: backdrop-filter: blur(18px) saturate(165%)
    '([a-z][a-z0-9-]*:(?!//)\\s*(?:[a-zA-Z0-9_.~%/#-]+\\([^)（）\\u4e00-\\u9fff]*\\)|[a-zA-Z0-9_.~%/#-]+)(?:\\s+(?:[a-zA-Z0-9_.~%/#-]+\\([^)（）\\u4e00-\\u9fff]*\\)|[a-zA-Z0-9_.~%/#-]+))*)',
    // 6. CSS inset shadow/box values: inset 0 1px 0
    '(\\binset(?:\\s+-?\\d+(?:\\.\\d+)?(?:px|rem|em|%)?){2,4}(?![a-zA-Z0-9_-]))',
    // 7. CSS / JS function calls: clamp(...), blur(18px), color-mix(...)
    '(\\b[a-z][a-z0-9-]*\\([^)（）\\u4e00-\\u9fff]*\\))',
    // 8. WCAG standards with optional threshold: WCAG AA (>=4.5:1)
    '(\\bWCAG\\s+(?:2\\.\\d\\s+)?(?:AAA|AA|A)(?:\\s*[（(][≥>=≤<\\d.:%+\\s-]+[）)])?)',
    // 9. Comparison thresholds: <340px, >=500px, ≥4.5:1, ≤16ms
    '((?:[≥≤]|[<>]=?)\\s*\\d+(?:\\.\\d+)?(?::\\d+|%|px|ms|s|rem|em|cqi|fps)?)',
    // 10. Hyphenated CSS / ARIA / media tokens: prefers-reduced-motion, inline-size, grid-template-areas
    '(\\b(?:prefers-[a-z-]+|aria-[a-z-]+|data-[a-z-]+|z-index|[a-z]{2,}-[a-z]{2,}(?:-[a-z0-9]+)*)\\b)',
    // 11. Known camelCase / CSS unit keywords
    '(\\b(?:layoutId|ResizeObserver|offsetLeft|offsetWidth|cqi|cqw|dvh|svh)\\b)',
    // 12. Numeric CSS & performance values: 1px, 8~12px, 200%, 60fps
    '(\\b\\d+(?:\\.\\d+)?(?:[~–-]\\d+(?:\\.\\d+)?)?(?:(?:px|rem|em|vh|vw|dvh|cqi|ms|fps|Hz)\\b|%))',
  ].join('|'),
  'g'
);

export function tokenizeInlineCode(text: string): InlineToken[] {
  if (!text) return [];
  const tokens: InlineToken[] = [];
  let lastIndex = 0;

  INLINE_CODE_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = INLINE_CODE_REGEX.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }
    const codeText = match[1] !== undefined ? match[1] : match[0];
    tokens.push({ type: 'code', value: codeText });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    tokens.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return tokens;
}
