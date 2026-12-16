import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const TOPICS_PATH = path.join(ROOT_DIR, 'topics.json');

const ALLOWED_CATEGORIES = new Set([
  '视觉质感',
  '微交互与动效',
  '布局与结构',
  'B端实战',
]);

const LIMITS = {
  title: { min: 2, max: 12 },
  term: { min: 1, max: 22 },
  summary: { min: 1, max: 36 },
  principle: { min: 20, max: 96 },
  noteTotalMax: 76,
  noteHeadlineMax: 20,
  notePointMax: 36,
  noteMinPoints: 1,
  noteMaxPoints: 2,
  usageTotalMax: 48,
  usageMinItems: 2,
  usageMaxItems: 5,
  tagsMin: 2,
  tagsMax: 4,
  tagMaxLen: 20,
  promptRecipe: { min: 80, max: 320 },
};

const NOTE_DIMENSIONS = ['ui', 'ux', 'dx', 'ax'];

/**
 * Splits text by single-character separators while ignoring separators inside (), （）, or backticks.
 */
function splitOutsideParens(text, separators) {
  const sepSet = new Set(separators);
  const parts = [];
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

function isValidIsoDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

function isSafeRelativePath(relPath) {
  if (typeof relPath !== 'string' || !relPath.trim()) return false;
  if (path.isAbsolute(relPath)) return false;
  const resolved = path.resolve(ROOT_DIR, relPath);
  return resolved.startsWith(ROOT_DIR + path.sep);
}

function validateDemoHtmlContract(demoAbsPath, relPath, prefix, errors) {
  const html = fs.readFileSync(demoAbsPath, 'utf8');

  const requiredTokens = [
    { token: 'fvd-theme', desc: '深浅色主题联动 (fvd-theme)' },
    { token: 'embed', desc: '嵌入模式支持 (?embed=1)' },
    { token: 'thumb', desc: '缩略图模式支持 (?thumb=1)' },
    { token: 'prefers-reduced-motion', desc: '减弱动效降级 (prefers-reduced-motion)' },
  ];

  for (const { token, desc } of requiredTokens) {
    if (!html.includes(token)) {
      errors.push(`${prefix} demo.html (${relPath}) 缺少契约要素：${desc}`);
    }
  }

  if (html.includes('demo-controls.css')) {
    errors.push(`${prefix} demo.html (${relPath}) 禁止引用已废弃的外链样式 demo-controls.css`);
  }

  if (/fraunces/i.test(html) || /--font-serif\b/i.test(html)) {
    errors.push(
      `${prefix} demo.html (${relPath}) 禁止引入 Fraunces 衬线字体或 --font-serif 令牌，请统一使用无衬线双字体栈`
    );
  }

  // Reject any external stylesheet links other than Google Fonts
  const linkTags = html.match(/<link\b[^>]*>/gi) || [];
  for (const tag of linkTags) {
    if (!/\brel\s*=\s*["']stylesheet["']/i.test(tag)) continue;
    const hrefMatch = tag.match(/\bhref\s*=\s*["']([^"']+)["']/i);
    const href = hrefMatch ? hrefMatch[1] : '';
    if (!/^https:\/\/fonts\.googleapis\.com\//i.test(href)) {
      errors.push(
        `${prefix} demo.html (${relPath}) 违反单文件自包含契约：不允许外链样式表 "${href || tag}"`
      );
    }
  }
}

function validate() {
  const errors = [];

  if (!fs.existsSync(TOPICS_PATH)) {
    console.error(`[validate:topics] 找不到文件：${TOPICS_PATH}`);
    process.exit(1);
  }

  let data;
  try {
    data = JSON.parse(fs.readFileSync(TOPICS_PATH, 'utf8'));
  } catch (err) {
    console.error(`[validate:topics] topics.json JSON 解析失败：${err.message}`);
    process.exit(1);
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    errors.push('topics.json 根节点必须为对象');
  } else {
    if (typeof data.title !== 'string' || !data.title.trim()) {
      errors.push('topics.json 缺少非空字符串字段 title');
    }
    if (typeof data.description !== 'string' || !data.description.trim()) {
      errors.push('topics.json 缺少非空字符串字段 description');
    }
    if (!Array.isArray(data.items) || data.items.length === 0) {
      errors.push('topics.json 的 items 必须为非空数组');
    }
  }

  if (errors.length === 0) {
    const seenIds = new Set();

    data.items.forEach((item, index) => {
      const prefix = `[items[${index}]${item && item.id ? ` #${item.id}` : ''}]`;

      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        errors.push(`${prefix} 条目必须为对象`);
        return;
      }

      // 1. id
      if (typeof item.id !== 'string' || !/^\d{3}$/.test(item.id)) {
        errors.push(`${prefix} id 必须为 3 位数字字符串（如 "001"），当前值：${JSON.stringify(item.id)}`);
      } else if (seenIds.has(item.id)) {
        errors.push(`${prefix} 存在重复 id："${item.id}"`);
      } else {
        seenIds.add(item.id);
      }

      // 2. date
      if (!isValidIsoDate(item.date)) {
        errors.push(`${prefix} date 必须为合法 YYYY-MM-DD 日期，当前值：${JSON.stringify(item.date)}`);
      }

      // 3. category
      if (typeof item.category !== 'string' || !ALLOWED_CATEGORIES.has(item.category)) {
        errors.push(
          `${prefix} category 必须为 ${[...ALLOWED_CATEGORIES].join(' / ')} 之一，当前值：${JSON.stringify(item.category)}`
        );
      }

      // 4. title
      if (typeof item.title !== 'string' || !item.title.trim()) {
        errors.push(`${prefix} title 不能为空`);
      } else {
        const len = item.title.trim().length;
        if (len < LIMITS.title.min || len > LIMITS.title.max) {
          errors.push(`${prefix} title 长度需在 ${LIMITS.title.min}~${LIMITS.title.max} 字符内（当前 ${len}）`);
        }
      }

      // 5. term
      if (typeof item.term !== 'string' || !item.term.trim()) {
        errors.push(`${prefix} term 不能为空`);
      } else {
        const len = item.term.trim().length;
        if (len < LIMITS.term.min || len > LIMITS.term.max) {
          errors.push(`${prefix} term 长度需 <= ${LIMITS.term.max} 字符（当前 ${len}）`);
        }
      }

      // 6. summary
      if (typeof item.summary !== 'string' || !item.summary.trim()) {
        errors.push(`${prefix} summary 不能为空`);
      } else {
        const len = item.summary.trim().length;
        if (len < LIMITS.summary.min || len > LIMITS.summary.max) {
          errors.push(`${prefix} summary 长度需 <= ${LIMITS.summary.max} 字符（当前 ${len}）`);
        }
      }

      // 7. principle
      if (typeof item.principle !== 'string' || !item.principle.trim()) {
        errors.push(`${prefix} principle 不能为空`);
      } else {
        const len = item.principle.trim().length;
        if (len < LIMITS.principle.min || len > LIMITS.principle.max) {
          errors.push(
            `${prefix} principle 长度需在 ${LIMITS.principle.min}~${LIMITS.principle.max} 字符内（当前 ${len}）`
          );
        }
      }

      // 8. notes.{ui, ux, dx, ax}
      if (!item.notes || typeof item.notes !== 'object' || Array.isArray(item.notes)) {
        errors.push(`${prefix} notes 必须为包含 ui/ux/dx/ax 的对象`);
      } else {
        for (const dim of NOTE_DIMENSIONS) {
          const val = item.notes[dim];
          if (typeof val !== 'string' || !val.trim()) {
            errors.push(`${prefix} notes.${dim} 不能为空`);
            continue;
          }
          const trimmed = val.trim();
          if (trimmed.length > LIMITS.noteTotalMax) {
            errors.push(
              `${prefix} notes.${dim} 总长需 <= ${LIMITS.noteTotalMax} 字符（当前 ${trimmed.length}）`
            );
          }
          const parts = splitOutsideParens(trimmed, ['；', ';'])
            .map((p) => p.trim())
            .filter(Boolean);
          const headline = parts[0] || '';
          const points = parts.slice(1);

          if (points.length < LIMITS.noteMinPoints || points.length > LIMITS.noteMaxPoints) {
            errors.push(
              `${prefix} notes.${dim} 须由分号分隔为 1 句金句 + ${LIMITS.noteMinPoints}~${LIMITS.noteMaxPoints} 条要点（当前 ${points.length} 条要点）`
            );
          }
          if (headline.length > LIMITS.noteHeadlineMax) {
            errors.push(
              `${prefix} notes.${dim} 首句金句需 <= ${LIMITS.noteHeadlineMax} 字符（当前 ${headline.length}）`
            );
          }
          points.forEach((pt, pIdx) => {
            if (pt.length > LIMITS.notePointMax) {
              errors.push(
                `${prefix} notes.${dim} 第 ${pIdx + 1} 条要点需 <= ${LIMITS.notePointMax} 字符（当前 ${pt.length}）`
              );
            }
          });
        }
      }

      // 9. usage.{good, avoid}
      if (!item.usage || typeof item.usage !== 'object' || Array.isArray(item.usage)) {
        errors.push(`${prefix} usage 必须为包含 good/avoid 的对象`);
      } else {
        for (const key of ['good', 'avoid']) {
          const val = item.usage[key];
          if (typeof val !== 'string' || !val.trim()) {
            errors.push(`${prefix} usage.${key} 不能为空`);
            continue;
          }
          const trimmed = val.trim();
          if (trimmed.length > LIMITS.usageTotalMax) {
            errors.push(
              `${prefix} usage.${key} 总长需 <= ${LIMITS.usageTotalMax} 字符（当前 ${trimmed.length}）`
            );
          }
          const entries = splitOutsideParens(trimmed, ['、', '；', ';'])
            .map((s) => s.trim())
            .filter(Boolean);
          if (entries.length < LIMITS.usageMinItems || entries.length > LIMITS.usageMaxItems) {
            errors.push(
              `${prefix} usage.${key} 分隔条目数需在 ${LIMITS.usageMinItems}~${LIMITS.usageMaxItems} 项（当前 ${entries.length}）`
            );
          }
        }
      }

      // 10. tags
      if (!Array.isArray(item.tags)) {
        errors.push(`${prefix} tags 必须为字符串数组`);
      } else {
        if (item.tags.length < LIMITS.tagsMin || item.tags.length > LIMITS.tagsMax) {
          errors.push(
            `${prefix} tags 数量需在 ${LIMITS.tagsMin}~${LIMITS.tagsMax} 项（当前 ${item.tags.length}）`
          );
        }
        const seenTags = new Set();
        item.tags.forEach((tag, tIdx) => {
          if (typeof tag !== 'string' || !tag.trim()) {
            errors.push(`${prefix} tags[${tIdx}] 必须为非空字符串`);
            return;
          }
          const normalized = tag.trim().toLowerCase();
          if (seenTags.has(normalized)) {
            errors.push(`${prefix} tags 存在重复项："${tag}"`);
          } else {
            seenTags.add(normalized);
          }
          if (tag.trim().length > LIMITS.tagMaxLen) {
            errors.push(
              `${prefix} tags[${tIdx}] ("${tag}") 长度需 <= ${LIMITS.tagMaxLen} 字符（当前 ${tag.trim().length}）`
            );
          }
        });
      }

      // 11. promptRecipe
      if (typeof item.promptRecipe !== 'string' || !item.promptRecipe.trim()) {
        errors.push(`${prefix} promptRecipe 不能为空`);
      } else {
        const len = item.promptRecipe.trim().length;
        if (len < LIMITS.promptRecipe.min || len > LIMITS.promptRecipe.max) {
          errors.push(
            `${prefix} promptRecipe 长度需在 ${LIMITS.promptRecipe.min}~${LIMITS.promptRecipe.max} 字符内（当前 ${len}）`
          );
        }
      }

      // 12. demoPath & demo.html contract
      if (!isSafeRelativePath(item.demoPath)) {
        errors.push(`${prefix} demoPath 必须为仓库内合法相对路径，当前值：${JSON.stringify(item.demoPath)}`);
      } else {
        const demoAbs = path.resolve(ROOT_DIR, item.demoPath);
        if (!fs.existsSync(demoAbs) || !fs.statSync(demoAbs).isFile()) {
          errors.push(`${prefix} demoPath 对应文件不存在：${item.demoPath}`);
        } else {
          validateDemoHtmlContract(demoAbs, item.demoPath, prefix, errors);
        }
      }

      // 13. docPath
      if (!isSafeRelativePath(item.docPath)) {
        errors.push(`${prefix} docPath 必须为仓库内合法相对路径，当前值：${JSON.stringify(item.docPath)}`);
      } else {
        const docAbs = path.resolve(ROOT_DIR, item.docPath);
        if (!fs.existsSync(docAbs) || !fs.statSync(docAbs).isFile()) {
          errors.push(`${prefix} docPath 对应文件不存在：${item.docPath}`);
        } else {
          const docContent = fs.readFileSync(docAbs, 'utf8');
          if (/heshen-1\.github\.io\/frontend-visual-daily/i.test(docContent)) {
            errors.push(
              `${prefix} docPath (${item.docPath}) 包含旧 GitHub Pages 链接，请将在线 Demo 主链接指向 https://visual.riverkits.com/`
            );
          }
        }
      }
    });
  }

  if (errors.length > 0) {
    console.error(`[validate:topics] 校验失败，共发现 ${errors.length} 处问题：`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `[validate:topics] 通过：已校验 ${data.items.length} 期主题索引、字数红线、文件路径及 demo.html 自包含契约。`
  );
}

validate();
