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

export interface MarkdownSegment {
  bold: boolean;
  text: string;
}

export type ParsedNote =
  | {
      kind: 'bullets';
      items: string[];
    }
  | {
      kind: 'markdown';
      segments: MarkdownSegment[];
    }
  | {
      kind: 'lead';
      lead: string;
      separator: string;
      rest: string;
    };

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
  // Match a trailing parenthetical annotation containing ASCII/code/English terms, e.g. （blur + saturate） or (Specular Rim)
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

  const plusSegments = splitOutsideParens(mainPart, ['+']).map((s) => s.trim()).filter(Boolean);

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

  // Graceful prose fallback when principle does not contain a `+` formula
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

export function parseDimensionNote(text: string): ParsedNote {
  const raw = text.trim();
  if (!raw) {
    return { kind: 'lead', lead: '-', separator: '', rest: '' };
  }

  // 1. Split by semicolons outside parentheses
  const semiParts = splitOutsideParens(raw, ['；', ';'])
    .map((s) => s.trim())
    .filter(Boolean);

  if (semiParts.length >= 3) {
    return {
      kind: 'bullets',
      items: semiParts,
    };
  }

  // 2. Respect explicit **bold** markdown markers if provided
  if (/\*\*[^*]+\*\*/.test(raw)) {
    const segments: MarkdownSegment[] = [];
    const boldRe = /\*\*([^*]+)\*\*/g;
    let lastIdx = 0;
    let m: RegExpExecArray | null;
    while ((m = boldRe.exec(raw)) !== null) {
      if (m.index > lastIdx) {
        segments.push({ bold: false, text: raw.slice(lastIdx, m.index) });
      }
      segments.push({ bold: true, text: m[1] });
      lastIdx = m.index + m[0].length;
    }
    if (lastIdx < raw.length) {
      segments.push({ bold: false, text: raw.slice(lastIdx) });
    }
    return { kind: 'markdown', segments };
  }

  // 3. Two semicolon-separated clauses: highlight first clause as conclusion anchor
  if (semiParts.length === 2) {
    return {
      kind: 'lead',
      lead: semiParts[0],
      separator: '；',
      rest: semiParts[1],
    };
  }

  // 4. Single sentence: highlight up to first comma/colon outside parentheses
  const commaSplit = splitFirstOutsideParens(raw, ['，', ',', '：']);
  if (commaSplit && commaSplit.left.trim() && commaSplit.right.trim()) {
    return {
      kind: 'lead',
      lead: commaSplit.left.trim(),
      separator: commaSplit.sep,
      rest: commaSplit.right.trim(),
    };
  }

  return {
    kind: 'lead',
    lead: raw,
    separator: '',
    rest: '',
  };
}

export function parseUsageTags(text: string | undefined): string[] {
  if (!text) return [];
  return splitOutsideParens(text, ['、', '；', ';'])
    .map((item) => item.trim().replace(/[。．.]$/, '').trim())
    .filter(Boolean);
}

/**
 * Tokenizes inline code snippets, CSS declarations/functions, accessibility/perf thresholds,
 * and numeric CSS units without breaking Chinese parentheses or swallowing punctuation.
 */
const INLINE_CODE_REGEX = new RegExp(
  [
    // 1. Explicit backticks: `...`
    '`([^`]+)`',
    // 2. CSS declaration with values: backdrop-filter: blur(16~20px) saturate(150~180%)
    '([a-z][a-z0-9-]*:(?!//)\\s*(?:[a-zA-Z0-9_.~%/#-]+\\([^)（）\\u4e00-\\u9fff]*\\)|[a-zA-Z0-9_.~%/#-]+)(?:\\s+(?:[a-zA-Z0-9_.~%/#-]+\\([^)（）\\u4e00-\\u9fff]*\\)|[a-zA-Z0-9_.~%/#-]+))*)',
    // 3. CSS inset shadow/box values: inset 0 1px 0
    '(\\binset(?:\\s+-?\\d+(?:\\.\\d+)?(?:px|rem|em|%)?){2,4}(?![a-zA-Z0-9_-]))',
    // 4. CSS / JS function calls: blur(16~20px), saturate(150~180%), saturate(), clamp(...)
    '(\\b[a-z][a-z0-9-]*\\([^)（）\\u4e00-\\u9fff]*\\))',
    // 5. WCAG standards with optional threshold in parens: WCAG AA（≥4.5:1） or WCAG AA
    '(\\bWCAG\\s+(?:2\\.\\d\\s+)?(?:AAA|AA|A)(?:[（(][≥>=≤<\\d.:%+\\s-]+[）)])?)',
    // 6. Standalone comparison thresholds: ≥4.5:1, >=4.5:1, ≤16ms
    '((?:[≥≤]|[<>]=)\\s*\\d+(?:\\.\\d+)?(?::\\d+|%|px|ms|s|rem|em|fps)?)',
    // 7. Hyphenated CSS / ARIA / media tokens: prefers-reduced-motion, backdrop-filter, z-index
    '(\\b(?:prefers-[a-z-]+|aria-[a-z-]+|data-[a-z-]+|z-index|[a-z]{2,}-[a-z]{2,}(?:-[a-z0-9]+)*)\\b)',
    // 8. Numeric CSS & performance values: 1px, 16~20px, 150~180%, 60fps, 120ms
    '(\\b\\d+(?:\\.\\d+)?(?:[~–-]\\d+(?:\\.\\d+)?)?(?:(?:px|rem|em|vh|vw|dvh|ms|fps|Hz)\\b|%))',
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
    // Group 1 is inner text of backtick code; otherwise full match
    const codeText = match[1] !== undefined ? match[1] : match[0];
    tokens.push({ type: 'code', value: codeText });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    tokens.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return tokens;
}
